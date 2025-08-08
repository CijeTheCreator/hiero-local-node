import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { actionType, parameters } = body;

    if (!actionType) {
      return NextResponse.json(
        { error: 'actionType is required' },
        { status: 400 }
      );
    }

    if (!parameters) {
      return NextResponse.json(
        { error: 'parameters object is required' },
        { status: 400 }
      );
    }

    // Map action types to their corresponding template files
    const templateMap: { [key: string]: string } = {
      // Account operations
      'create-account': 'code-for-actions/account/transactions/create-account.js',
      'update-account': 'code-for-actions/account/transactions/update-account.js',
      'delete-account': 'code-for-actions/account/transactions/delete-account.js',
      'transfer-hbar': 'code-for-actions/account/transactions/transfer-hbar.js',
      'approve-allowance': 'code-for-actions/account/transactions/approve-allowance.js',
      'delete-allowance': 'code-for-actions/account/transactions/delete-allowance.js',
      
      // HCS operations
      'create-topic': 'code-for-actions/hcs/transactions/create-topic.js',
      'update-topic': 'code-for-actions/hcs/transactions/update-topic.js',
      'delete-topic': 'code-for-actions/hcs/transactions/delete-topic.js',
      'submit-message': 'code-for-actions/hcs/transactions/submit-message.js',
      
      // Token operations
      'create-token': 'code-for-actions/hts/transactions/create-token.js',
      'update-token': 'code-for-actions/hts/transactions/update-token.js',
      'delete-token': 'code-for-actions/hts/transactions/delete-token.js',
      'mint-token': 'code-for-actions/hts/transactions/mint-token.js',
      'burn-token': 'code-for-actions/hts/transactions/burn-token.js',
      'transfer-tokens': 'code-for-actions/hts/transactions/transfer-tokens.js',
      'associate-tokens': 'code-for-actions/hts/transactions/associate-tokens.js',
      
      // NFT operations  
      'create-nft': 'code-for-actions/hts/nft/create-nft.js',
      
      // Scheduled transactions
      'create-scheduled': 'code-for-actions/scheduled/create-scheduled.js',
      'sign-scheduled': 'code-for-actions/scheduled/sign-scheduled.js',
      'delete-scheduled': 'code-for-actions/scheduled/delete-scheduled.js',
    };

    const templateFile = templateMap[actionType];
    
    if (!templateFile) {
      return NextResponse.json(
        { error: `Unsupported action type: ${actionType}` },
        { status: 400 }
      );
    }

    try {
      // Read the template file
      const templatePath = path.join(process.cwd(), templateFile);
      let templateContent = await fs.readFile(templatePath, 'utf-8');

      // Replace template placeholders with actual values
      Object.entries(parameters).forEach(([key, value]) => {
        const placeholder = `{{${key.toUpperCase()}}}`;
        templateContent = templateContent.replace(new RegExp(placeholder, 'g'), String(value));
      });

      // Convert to TypeScript-style imports
      templateContent = templateContent.replace(
        /require\("@hashgraph\/sdk"\)/g,
        'import from "@hashgraph/sdk"'
      );

      // Add proper import statement
      const importMatch = templateContent.match(/const \{([^}]+)\} = require\("@hashgraph\/sdk"\);/);
      if (importMatch) {
        const imports = importMatch[1].trim().split(',').map(imp => imp.trim()).join(', ');
        templateContent = templateContent.replace(
          importMatch[0],
          `import { ${imports} } from "@hashgraph/sdk";`
        );
      }

      const result = {
        actionType,
        parameters,
        generatedCode: templateContent,
        success: true,
      };

      return NextResponse.json(result);

    } catch (fileError) {
      console.error('Error reading template file:', fileError);
      return NextResponse.json(
        { error: `Template file not found for action: ${actionType}` },
        { status: 404 }
      );
    }

  } catch (error) {
    console.error('Error generating code:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate code' },
      { status: 500 }
    );
  }
}