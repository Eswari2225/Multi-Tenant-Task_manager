/**
 * Request Logging Middleware
 * Logs all incoming requests with details for debugging
 */

export class RequestLogger {
  /**
   * Log incoming requests
   */
  static log(req, res, next) {
    const startTime = Date.now();
    const originalSend = res.send;

    // Log request
    const requestLog = {
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      query: req.query,
      params: req.params,
      headers: RequestLogger.sanitizeHeaders(req.headers),
      ip: req.ip,
      userAgent: req.get('user-agent'),
      user: req.user?.userId || 'UNAUTHENTICATED',
      organizationId: req.organizationId || 'N/A',
    };

    console.log('📨 REQUEST:', JSON.stringify(requestLog, null, 2));

    // Intercept response
    res.send = function (data) {
      const duration = Date.now() - startTime;
      const statusCode = res.statusCode;

      const responseLog = {
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        statusCode,
        duration: `${duration}ms`,
        success: statusCode < 400,
      };

      if (statusCode >= 400) {
        console.error('❌ RESPONSE ERROR:', JSON.stringify(responseLog, null, 2));
      } else {
        console.log('✅ RESPONSE:', JSON.stringify(responseLog, null, 2));
      }

      return originalSend.call(this, data);
    };

    next();
  }

  /**
   * Sanitize headers to hide sensitive data
   */
  static sanitizeHeaders(headers) {
    const sanitized = { ...headers };
    const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key', 'x-auth-token'];

    for (const header of sensitiveHeaders) {
      if (header in sanitized) {
        sanitized[header] = '***REDACTED***';
      }
    }

    return sanitized;
  }

  /**
   * Log database queries
   */
  static logDatabaseQuery(query, duration) {
    console.log(`🗄️  DB QUERY [${duration}ms]:`, query);
  }

  /**
   * Log external API calls
   */
  static logExternalAPI(method, url, statusCode, duration) {
    console.log(`🌐 API CALL [${statusCode}] [${duration}ms] ${method} ${url}`);
  }
}
