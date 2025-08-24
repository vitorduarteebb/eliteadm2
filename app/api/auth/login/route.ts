import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

// Banco de dados simples em memória
const users = [
  {
    id: '1',
    name: 'Administrador',
    email: 'admin@admin.com',
    password: 'admin123',
    role: 'admin',
    isActive: true,
    permissions: ['system.admin', 'dashboard_view', 'users_view'],
    aiUsageLimit: 1000,
    aiUsageCount: 0,
    aiUsageResetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    createdAt: new Date('2024-01-01'),
    lastLogin: null,
  },
  {
    id: '2',
    name: 'Usuário Teste',
    email: 'user@portalauto.com',
    password: 'password',
    role: 'user',
    isActive: true,
    permissions: ['dashboard_view', 'contacts_view'],
    aiUsageLimit: 100,
    aiUsageCount: 15,
    aiUsageResetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    createdAt: new Date('2024-01-15'),
    lastLogin: new Date(),
  },
];

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    console.log('🔍 Tentativa de login:', { email, password: password ? '***' : 'undefined' });

    // Validar dados
    if (!email || !password) {
      console.log('❌ Dados faltando:', { email: !!email, password: !!password });
      return NextResponse.json(
        { message: 'E-mail e senha são obrigatórios' },
        { status: 400 }
      );
    }

    // Buscar usuário
    const user = users.find(u => u.email === email);
    console.log('👤 Usuário encontrado:', user ? 'Sim' : 'Não');

    if (!user) {
      console.log('❌ Usuário não encontrado para:', email);
      return NextResponse.json(
        { message: 'Credenciais inválidas' },
        { status: 401 }
      );
    }

    // Verificar senha (comparação simples)
    const isValidPassword = password === user.password;
    console.log('🔐 Senha válida:', isValidPassword);

    if (!isValidPassword) {
      console.log('❌ Senha incorreta para usuário:', email);
      return NextResponse.json(
        { message: 'Credenciais inválidas' },
        { status: 401 }
      );
    }

    // Verificar se o usuário está ativo
    if (!user.isActive) {
      console.log('❌ Usuário inativo:', email);
      return NextResponse.json(
        { message: 'Conta desativada. Entre em contato com o administrador.' },
        { status: 403 }
      );
    }

    // Atualizar último login
    user.lastLogin = new Date();

    // Gerar token JWT
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    // Remover senha da resposta
    const { password: _, ...userResponse } = user;

    console.log('✅ Login bem-sucedido para:', email);

    return NextResponse.json({
      user: userResponse,
      token,
    });

  } catch (error) {
    console.error('💥 Erro no login:', error);
    return NextResponse.json(
      { message: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
