/**
 * Xget - High-performance acceleration engine for developer resources
 * Copyright (C) 2025 Xi Xu
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { handleRequest } from '../src/index.js';

/**
 * EdgeOne Pages Node Function handler for all routes.
 *
 * This catch-all route handler processes all incoming requests to the Xget
 * acceleration engine. It delegates request processing to the main handleRequest
 * function from the Worker code, maintaining full compatibility with the
 * existing implementation.
 *
 * The [[default]] syntax in the filename creates a catch-all route that matches
 * any path, allowing this single function to handle all requests to the Pages
 * application.
 *
 * @param {Object} context - EdgeOne Pages Function context
 * @param {Request} context.request - The incoming HTTP request
 * @param {Object} context.env - Environment variables and bindings
 * @param {Object} context.params - Route parameters (path segments from [[default]])
 * @param {string} context.uuid - Unique request identifier
 * @param {string} context.clientIp - Client IP address
 * @param {Object} context.server - Server information (region, requestId)
 * @param {Object} context.geo - Geographic location data
 * @returns {Promise<Response>} The HTTP response to return to the client
 *
 * @example
 * // This is called automatically by EdgeOne Pages
 * // User requests: https://xget.pages.dev/npm/lodash
 * // Runtime invokes: onRequest(context)
 * // Returns: Response with package data
 *
 * @example
 * // Environment variables usage
 * // edgeone.json or console: TIMEOUT_SECONDS = "60"
 * // context.env contains: { TIMEOUT_SECONDS: "60" }
 * // handleRequest uses createConfig(env) to override defaults
 */
export default async function onRequest(context) {
  // Extract request and env from context
  const { request, env } = context;

  // Create a minimal ExecutionContext-like object for compatibility with Worker code
  const ctx = {
    waitUntil: (promise) => {
      // EdgeOne Pages doesn't expose waitUntil in the same way
      // Background tasks should complete within the request lifecycle
      promise.catch(err => console.error('Background task error:', err));
    },
    passThroughOnException: () => {
      // Pages doesn't support passThroughOnException, so this is a no-op
      console.warn('passThroughOnException is not supported in Pages Functions');
    }
  };

  // Delegate to the main request handler
  return handleRequest(request, env, ctx);
}
