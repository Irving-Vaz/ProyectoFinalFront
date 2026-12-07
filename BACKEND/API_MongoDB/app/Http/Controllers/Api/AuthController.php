<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $nombre = trim((string) ($request->input('nombre') ?? $request->input('name') ?? ''));
        $apellidoPaterno = trim((string) ($request->input('APaterno') ?? $request->input('apellido_paterno') ?? ''));
        $apellidoMaterno = trim((string) ($request->input('AMaterno') ?? $request->input('apellido_materno') ?? ''));
        $fechaNacimiento = $request->input('FNacimiento') ?? $request->input('fecha_nacimiento');
        $correo = strtolower(trim((string) ($request->input('correo') ?? $request->input('email') ?? '')));
        $password = (string) ($request->input('password') ?? '');

        if (!$nombre || !$correo || !$password) {
            return response()->json([
                'status' => false,
                'mensaje' => 'Faltan datos para el registro'
            ], 400);
        }

        if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            return response()->json([
                'status' => false,
                'mensaje' => 'El correo electrónico no es válido'
            ], 422);
        }

        if (strlen($password) < 6) {
            return response()->json([
                'status' => false,
                'mensaje' => 'La contraseña debe tener al menos 6 caracteres'
            ], 422);
        }

        if (User::where('email', $correo)->first()) {
            return response()->json([
                'status' => false,
                'mensaje' => 'El correo ya está registrado'
            ], 409);
        }

        $usuario = User::create([
            'name' => $nombre,
            'apellido_paterno' => $apellidoPaterno ?: null,
            'apellido_materno' => $apellidoMaterno ?: null,
            'fecha_nacimiento' => $fechaNacimiento ?: null,
            'email' => $correo,
            'password' => Hash::make($password),
        ]);

        return response()->json([
            'status' => true,
            'mensaje' => 'Usuario registrado',
            'usuario' => [
                'id' => (string) ($usuario->_id ?? $usuario->id),
                'nombre' => $usuario->name,
                'apellido_paterno' => $usuario->apellido_paterno,
                'apellido_materno' => $usuario->apellido_materno,
                'fecha_nacimiento' => $usuario->fecha_nacimiento,
                'correo' => $usuario->email,
            ]
        ], 201);
    }

    public function login(Request $request)
    {
        $correo = strtolower(trim((string) ($request->input('correo') ?? $request->input('email') ?? '')));
        $password = (string) ($request->input('password') ?? '');

        if (!$correo || !$password) {
            return response()->json([
                'status' => false,
                'mensaje' => 'Faltan credenciales'
            ], 400);
        }

        $usuario = User::where('email', $correo)->first();

        if (!$usuario || !Hash::check($password, $usuario->password)) {
            return response()->json([
                'status' => false,
                'mensaje' => 'Credenciales incorrectas'
            ], 401);
        }

        $token = Str::random(60);
        $usuario->api_token = $token;
        $usuario->save();

        return response()->json([
            'status' => true,
            'mensaje' => 'Acceso concedido',
            'token' => $token,
            'usuario' => [
                'id' => (string) ($usuario->_id ?? $usuario->id),
                'nombre' => $usuario->name,
                'correo' => $usuario->email,
            ]
        ], 200);
    }

    public function logout(Request $request)
    {
        $token = $request->bearerToken() ?? $request->header('X-Api-Token');

        if ($token) {
            $usuario = User::where('api_token', $token)->first();
            if ($usuario) {
                $usuario->api_token = null;
                $usuario->save();
            }
        }

        return response()->json([
            'status' => true,
            'mensaje' => 'Sesión cerrada'
        ], 200);
    }
}