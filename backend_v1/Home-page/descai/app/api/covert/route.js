import { readFile, writeFile, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { convertToPlaintext } from './helper';

export async function POST(request) {
  try {
    // Parse JSON body
    const body = await request.json();
    const { filename } = body;

    // Validate filename
    if (!filename) {
      return Response.json(
        { error: 'No filename provided' },
        { status: 400 }
      );
    }

    // Construct file path
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    const filePath = join(uploadsDir, filename);

    // Check if file exists
    if (!existsSync(filePath)) {
      return Response.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    // Get file extension
    const fileExtension = filename.toLowerCase().substring(filename.lastIndexOf('.'));

    // Read the file
    const buffer = await readFile(filePath);

    // Convert to plaintext
    let plaintext;
    try {
      plaintext = await convertToPlaintext(buffer, fileExtension);
    } catch (conversionError) {
      return Response.json(
        { error: conversionError.message },
        { status: 500 }
      );
    }

    // Generate text filename
    const baseFilename = filename.substring(0, filename.lastIndexOf('.'));
    const textFilename = `${baseFilename}.txt`;
    const textFilePath = join(uploadsDir, textFilename);

    // Save plaintext to file
    await writeFile(textFilePath, plaintext, 'utf-8');

    // Delete original file after successful conversion
    await unlink(filePath);

    // Return response
    return Response.json({
      success: true,
      textFilename: textFilename,
      plaintext: plaintext,
      length: plaintext.length
    });

  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
}