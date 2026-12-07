<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiTokenMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken() ?? $request->header('X-Api-Token');

        if (!$token) {
            return response()->json([
                'status' => false,
                'mensaje' => 'Acceso denegado: se requiere sesión activa'
            ], 401);
        }

        $usuario = User::where('api_token', $token)->first();

        if (!$usuario) {
            return response()->json([
                'status' => false,
                'mensaje' => 'Token inválido o sesión expirada'
            ], 401);
        }

        $request->merge(['auth_user' => $usuario]);

        return $next($request);
    }
}