import type { FastifyReply, FastifyRequest } from 'fastify';
import { STATUS_CODES } from 'node:http';

// Throw this from a route to send an error response, e.g.
// throw new HttpError(404, 'Application 3 not found')
export class HttpError extends Error {
    constructor(
        public status: number,
        message: string,
    ) {
        super(message);
    }
}

// Problem Details (RFC 9457). type "about:blank" means title is just the status text.
function problem(
    request: FastifyRequest,
    reply: FastifyReply,
    status: number,
    detail: string,
    extra = {},
) {
    return reply
        .code(status)
        .type('application/problem+json')
        .send({
            type: 'about:blank',
            title: STATUS_CODES[status],
            status,
            detail,
            instance: request.url,
            ...extra,
        });
}

export function errorHandler(
    error: Error & { statusCode?: number; issues?: any[] },
    request: FastifyRequest,
    reply: FastifyReply,
) {
    // Zod validation error from schema.parse()
    if (error.issues) {
        const errors = error.issues.map((issue) => ({
            field: issue.path.join('.') || 'body',
            message: issue.message,
        }));
        return problem(request, reply, 422, 'Request validation failed', {
            errors,
        });
    }

    if (error instanceof HttpError) {
        return problem(request, reply, error.status, error.message);
    }

    // Fastify's own errors, such as malformed JSON (400)
    if (error.statusCode && error.statusCode < 500) {
        return problem(request, reply, error.statusCode, error.message);
    }

    request.log.error(error);
    return problem(request, reply, 500, 'An unexpected error occurred');
}

export function notFoundHandler(request: FastifyRequest, reply: FastifyReply) {
    return problem(
        request,
        reply,
        404,
        `Route ${request.method} ${request.url} not found`,
    );
}
