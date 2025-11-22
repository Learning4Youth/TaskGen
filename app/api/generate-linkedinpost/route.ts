import { NextRequest, NextResponse } from 'next/server';

const WEBHOOK_URL = 'https://n8n.learningforyouth.com/webhook/LinkedInCarousel';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('=== LinkedIn Post Route - Received Request ===');
    console.log(JSON.stringify(body, null, 2));
    console.log('=== Calling webhook at:', WEBHOOK_URL, '===');

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    console.log('=== n8n Webhook Response Status ===', response.status);

    const responseClone = response.clone();

    if (!response.ok) {
      let errorText = '';
      try {
        errorText = await responseClone.text();
      } catch (e) {
        errorText = 'Could not read error response';
      }
      
      console.error('=== n8n Webhook Error Response ===', errorText);
      
      return NextResponse.json(
        { 
          success: false, 
          error: `Webhook returned status ${response.status}`,
          details: errorText,
          webhookUrl: WEBHOOK_URL
        },
        { status: response.status }
      );
    }

    let result;
    try {
      result = await response.json();
    } catch (parseError) {
      const textResponse = await responseClone.text();
      console.log('=== Non-JSON Response ===', textResponse);
      
      return NextResponse.json({
        success: true,
        output: textResponse,
        data: { message: textResponse }
      });
    }

    console.log('=== n8n Webhook Success ===');
    console.log(JSON.stringify(result, null, 2));

    // Handle array response from n8n
    let responseData = result;
    
    // If n8n returns an array, get the first item
    if (Array.isArray(result) && result.length > 0) {
      responseData = result[0];
      console.log('=== Extracted first array item ===');
    }

    // Return the data with success flag
    return NextResponse.json({
      success: responseData.success !== false,
      linkedInPost: responseData.linkedInPost || '',
      carousel: responseData.carousel || '',
      output: responseData.output || '',
      data: responseData
    });

  } catch (error: any) {
    console.error('=== LinkedIn Post Route Error ===');
    console.error('Error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Internal server error',
        stack: error.stack 
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST.' },
    { status: 405 }
  );
}