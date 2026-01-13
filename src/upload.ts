import { spawn } from 'bun';
import keytar from 'keytar';
import path from 'path';
import yoctoSpinner from 'yocto-spinner';

export const upload = async (filePath: string) => {
  const video = Bun.file(filePath);
  if (!await video.exists()) throw new Error('File doesn\'t exist');
  if (video.type !== 'video/mp4') throw new Error('Invalid file type');
 
  const credentials = await keytar.findCredentials('LuckyDrive');
  if (credentials.length == 0) return console.log('Credentials not found, use login command');
  const token = credentials[0].password; 

  const proc = spawn([
    '.dist/ffmpeg.exe',
    '-i', filePath,
    '-vf', 'thumbnail,scale=320:-1',
    '-frames:v', '1',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    'pipe:1',
  ],
  {
    stdout: 'pipe',
    stderr: 'pipe',
  }
  );
  const durationRaw = new TextDecoder().decode(await new Response(proc.stderr!).arrayBuffer()).match(/Duration: (\d+):(\d+):(\d+\.\d+)/);
  const [, h, m, s] = durationRaw!;
  const duration = Math.ceil(parseInt(h) * 3600 + parseInt(m) * 60 + parseFloat(s));

  const thumbnailBuffer = await new Response(proc.stdout!).arrayBuffer();
  
  const uploadResponse = await fetch(`${process.env.API_ENDPOINT}/api/upload`, {
    method: 'POST',
    headers: {
      token
    },
    body: JSON.stringify({
      videoSize: video.size,
      thumbnailSize: thumbnailBuffer.byteLength
    }),
  });

  const uploadResponseBody = await uploadResponse.json();
  if (uploadResponse.status !== 200) console.log(`Upload failed: ${uploadResponseBody.error}`);
  
  const { videoId, videoUploadUrl, thumbnailUploadUrl } = uploadResponseBody;

  const uploadSpinner = yoctoSpinner({ text: 'Uploading files...' }).start();
  const [videoResult, thumbnailResult] = await Promise.all([
    fetch(videoUploadUrl, { method: 'PUT', body: Bun.file(filePath) }),
    fetch(thumbnailUploadUrl, { method: 'PUT', body: thumbnailBuffer }),
  ]);

  if (videoResult.status !== 200) return console.log(`Upload video failed: ${videoResult.statusText}`);
  if (thumbnailResult.status !== 200) return console.log(`Upload thumbnail failed: ${thumbnailResult.statusText}`);

  const insertResponse = await fetch(`${process.env.API_ENDPOINT}/api/insert`, {
    method: 'POST',
    headers: {
      token
    },
    body: JSON.stringify({
      videoId,
      fileName: path.parse(filePath).base,
      duration,
      size: video.size
    })
  });

  if (insertResponse.status !== 200) return console.log(`Upload failed: ${insertResponse.statusText}`);

  uploadSpinner.success('Upload success');
  console.log((await insertResponse.json()).videoUrl);
};