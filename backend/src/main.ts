import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

// ============================================
// REDIS ERROR SUPPRESSION - MUST BE FIRST
// ============================================
const originalError = console.error;
const originalLog = console.log;
const originalWarn = console.warn;
const originalDir = console.dir;
const originalTrace = console.trace;

// Check if message should be suppressed
const shouldSuppress = (message: string): boolean => {
  if (!message) return false;
  const msg = message.toLowerCase();
  return (
    msg.includes('econnrefused') ||
    msg.includes('connection is closed') ||
    msg.includes('6379') ||
    msg.includes('::1:6379') ||
    msg.includes('127.0.0.1:6379') ||
    (msg.includes('aggregateerror') && msg.includes('econnrefused')) ||
    msg.includes('connectionclosehandler') ||
    msg.includes('ioredis') ||
    msg.includes('redis.js') ||
    msg.includes('internalconnectmultiple') ||
    msg.includes('afterconnectmultiple') ||
    msg.includes('at internalconnectmultiple') ||
    msg.includes('at afterconnectmultiple') ||
    msg.includes('node:net:1118') ||
    msg.includes('node:net:1685') ||
    msg.includes('node:net:1648') ||
    msg.includes('node:net:1678')
  );
};

// Override all console methods
console.error = (...args: any[]) => {
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ');
  if (shouldSuppress(message)) return;
  originalError.apply(console, args);
};

console.log = (...args: any[]) => {
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ');
  if (shouldSuppress(message)) return;
  originalLog.apply(console, args);
};

console.warn = (...args: any[]) => {
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ');
  if (shouldSuppress(message) && !message.includes('⚠️') && !message.includes('💡')) {
    return;
  }
  originalWarn.apply(console, args);
};

console.dir = (...args: any[]) => {
  const message = JSON.stringify(args);
  if (shouldSuppress(message)) return;
  originalDir.apply(console, args);
};

console.trace = (...args: any[]) => {
  const message = args.map(arg => 
    typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
  ).join(' ');
  if (shouldSuppress(message)) return;
  originalTrace.apply(console, args);
};

// Suppress process.stdout for Redis errors
const originalStdoutWrite = process.stdout.write.bind(process.stdout);
process.stdout.write = function(chunk: any, encoding?: any, cb?: any): boolean {
  if (chunk) {
    const str = chunk.toString();
    if (shouldSuppress(str)) {
      return true; // Suppress
    }
  }
  return originalStdoutWrite(chunk, encoding, cb);
};

// Suppress process.stderr for Redis errors
const originalStderrWrite = process.stderr.write.bind(process.stderr);
process.stderr.write = function(chunk: any, encoding?: any, cb?: any): boolean {
  if (chunk) {
    const str = chunk.toString();
    if (shouldSuppress(str)) {
      return true; // Suppress
    }
  }
  return originalStderrWrite(chunk, encoding, cb);
};

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  const errorMessage = (error?.message || '').toLowerCase();
  const errorStack = (error?.stack || '').toLowerCase();
  const errorName = error?.name || '';
  
  if (
    errorName === 'AggregateError' ||
    errorMessage.includes('econnrefused') ||
    errorMessage.includes('connection is closed') ||
    errorStack.includes('6379') ||
    errorStack.includes('ioredis') ||
    errorStack.includes('redis.js') ||
    errorStack.includes('internalconnectmultiple') ||
    errorStack.includes('afterconnectmultiple') ||
    (errorStack.includes('node:net') && errorStack.includes('6379'))
  ) {
    return; // Suppress Redis errors
  }
  
  originalError('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  const errorMessage = (reason?.message || '').toLowerCase();
  const errorStack = (reason?.stack || '').toLowerCase();
  const errorCode = reason?.code || '';
  
  // Suppress Redis connection errors
  if (errorCode === 'ECONNREFUSED') {
    const address = reason?.address || reason?.errors?.[0]?.address || '';
    if (address.includes('6379') || address.includes('::1') || address.includes('127.0.0.1')) {
      return;
    }
  }
  
  if (
    errorMessage.includes('connection is closed') ||
    errorStack.includes('connectionclosehandler') ||
    errorStack.includes('ioredis') ||
    errorStack.includes('redis.js')
  ) {
    return;
  }
  
  // Suppress AggregateError from Redis
  if (
    reason?.code === 'ECONNREFUSED' &&
    (reason?.errors?.some((e: any) => e?.address?.includes('6379')) ||
     reason?.errors?.some((e: any) => e?.address?.includes('::1')) ||
     reason?.errors?.some((e: any) => e?.address?.includes('127.0.0.1')))
  ) {
    return;
  }
  
  // Suppress EADDRINUSE for port 3000 (watch mode restart)
  if (errorCode === 'EADDRINUSE' && errorMessage.includes('3000')) {
    originalError(`⚠️  Port 3000 is already in use. Please stop the existing process.`);
    originalError(`💡 Run: netstat -ano | findstr :3000  (then kill the PID)`);
    return;
  }
  
  // Only log other unhandled rejections
  originalError('Unhandled Rejection at:', promise, 'reason:', reason);
});

// ============================================
// BOOTSTRAP APPLICATION
// ============================================
async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    
    // Enable CORS for frontend
    app.enableCors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3001',
      credentials: true,
    });

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    const port = process.env.PORT || 3000;
    
    try {
      await app.listen(port);
      originalLog(`🚀 CIVITAS Backend running on http://localhost:${port}`);
    } catch (error: any) {
      if (error?.code === 'EADDRINUSE') {
        originalError(`❌ Port ${port} is already in use. Please stop the existing process.`);
        originalError(`💡 Run: netstat -ano | findstr :${port}  (then kill the PID)`);
        process.exit(1);
      } else {
        originalError('Failed to start server:', error);
        process.exit(1);
      }
    }
  } catch (error) {
    originalError('Failed to bootstrap application:', error);
    process.exit(1);
  }
}

bootstrap();
