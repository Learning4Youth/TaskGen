// app/api/generate/route.ts
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { webhookCalls } = body;
    
    // Base URL for n8n webhooks - PRODUCTION PATH
    const baseUrl = 'https://n8n.learningforyouth.com/webhook/';
    
    // Process all webhook calls in parallel
    const results = await Promise.allSettled(
      webhookCalls.map(async (call: any) => {
        try {
          // Construct webhook URL
          const webhookUrl = `${baseUrl}${call.endpoint}`;
          
          console.log(`Calling webhook: ${call.name} - ${webhookUrl}`);
          console.log(`With data:`, call.data);
          
          // Call n8n webhook with POST method and JSON body
          const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(call.data)
          });
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error(`Webhook ${call.name} error response:`, errorText);
            throw new Error(`Webhook ${call.name} returned status: ${response.status}`);
          }
          
          const data = await response.json();
          
          return {
            name: call.name,
            output: data.output || data.result || data.content || data.message || JSON.stringify(data, null, 2),
            success: true
          };
        } catch (error) {
          console.error(`Error calling ${call.name} webhook:`, error);
          return {
            name: call.name,
            error: error instanceof Error ? error.message : 'Unknown error',
            success: false
          };
        }
      })
    );
    
    // Format results
    const formattedResults = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          name: webhookCalls[index].name,
          error: result.reason?.message || 'Failed to call webhook',
          success: false
        };
      }
    });
    
    return Response.json({ 
      results: formattedResults,
      success: true
    });
    
  } catch (error) {
    console.error('API route error:', error);
    return Response.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to generate content',
        success: false
      },
      { status: 500 }
    );
  }
}