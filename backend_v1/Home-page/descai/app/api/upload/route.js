import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return Response.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate file type - accept multiple document formats
    const allowedExtensions = ['.pdf', '.txt', '.md', '.docx', '.doc', '.odt', '.rtf', '.epub'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    if (!allowedExtensions.includes(fileExtension)) {
      return Response.json({ 
        error: `Invalid file type. Accepted: ${allowedExtensions.join(', ')}` 
      }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create uploads folder if it doesn't exist
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    // Save file
    const path = join(uploadsDir, file.name);
    await writeFile(path, buffer);

    return Response.json({ 
      success: true, 
      filename: file.name,
      size: file.size 
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}