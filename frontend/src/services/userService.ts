/**
 * 👥 Serviço de Gerenciamento de Usuários - PortalAuto Modern
 * Integração com a API Django para gerenciar usuários, papéis e grupos
 */

interface User {
  id: string;
  username: string;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
  last_login: Date | null;
  date_joined: Date;
  department?: string;
  custom_role?: Role;
}

interface Role {
  id: string;
  name: string;
  description: string;
  access_level: number;
  can_manage_users: boolean;
  can_manage_roles: boolean;
  can_manage_courses: boolean;
  can_view_reports: boolean;
  can_manage_system: boolean;
  is_active: boolean;
}

interface UserGroup {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  users_count: number;
}

interface CreateUserData {
  username: string;
  full_name: string;
  email: string;
  password: string;
  role: string;
  is_active: boolean;
  department?: string;
}

interface CreateRoleData {
  name: string;
  description: string;
  access_level: number;
  can_manage_users: boolean;
  can_manage_roles: boolean;
  can_manage_courses: boolean;
  can_view_reports: boolean;
  can_manage_system: boolean;
  is_active: boolean;
}

class UserService {
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
  }

  /**
   * Lista todos os usuários
   */
  async getUsers(): Promise<User[]> {
    try {
      const response = await fetch(`${this.baseURL}/users/users/`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erro ao buscar usuários: ${response.statusText}`);
      }

      const data = await response.json();
      return data.users || [];
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      throw error;
    }
  }

  /**
   * Cria um novo usuário
   */
  async createUser(userData: CreateUserData): Promise<User> {
    try {
      const response = await fetch(`${this.baseURL}/users/users/`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erro ao criar usuário: ${errorData.error || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      throw error;
    }
  }

  /**
   * Atualiza um usuário existente
   */
  async updateUser(userId: string, userData: Partial<CreateUserData>): Promise<User> {
    try {
      const response = await fetch(`${this.baseURL}/users/users/${userId}/`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erro ao atualizar usuário: ${errorData.error || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw error;
    }
  }

  /**
   * Desativa um usuário
   */
  async deleteUser(userId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseURL}/users/users/${userId}/`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erro ao excluir usuário: ${errorData.error || response.statusText}`);
      }
    } catch (error) {
      console.error('Erro ao excluir usuário:', error);
      throw error;
    }
  }

  /**
   * Lista todos os papéis
   */
  async getRoles(): Promise<Role[]> {
    try {
      const response = await fetch(`${this.baseURL}/users/roles/`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erro ao buscar papéis: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar papéis:', error);
      throw error;
    }
  }

  /**
   * Cria um novo papel
   */
  async createRole(roleData: CreateRoleData): Promise<Role> {
    try {
      const response = await fetch(`${this.baseURL}/users/roles/`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(roleData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erro ao criar papel: ${errorData.error || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao criar papel:', error);
      throw error;
    }
  }

  /**
   * Atualiza um papel existente
   */
  async updateRole(roleId: string, roleData: Partial<CreateRoleData>): Promise<Role> {
    try {
      const response = await fetch(`${this.baseURL}/users/roles/${roleId}/`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(roleData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erro ao atualizar papel: ${errorData.error || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao atualizar papel:', error);
      throw error;
    }
  }

  /**
   * Desativa um papel
   */
  async deleteRole(roleId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseURL}/users/roles/${roleId}/`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erro ao excluir papel: ${errorData.error || response.statusText}`);
      }
    } catch (error) {
      console.error('Erro ao excluir papel:', error);
      throw error;
    }
  }

  /**
   * Lista todos os grupos
   */
  async getGroups(): Promise<UserGroup[]> {
    try {
      const response = await fetch(`${this.baseURL}/users/groups/`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erro ao buscar grupos: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar grupos:', error);
      throw error;
    }
  }

  /**
   * Obtém estatísticas do dashboard
   */
  async getDashboardStats(): Promise<any> {
    try {
      const response = await fetch(`${this.baseURL}/users/dashboard/stats/`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Erro ao buscar estatísticas: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      throw error;
    }
  }

  /**
   * Obtém o token de autenticação do localStorage
   */
  private getAuthToken(): string {
    // Por enquanto, vamos remover a autenticação para testes
    // Em produção, você deve implementar um sistema de autenticação JWT
    return '';
  }

  /**
   * Obtém headers básicos para as requisições
   */
  private getHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
    };
  }

  /**
   * Verifica se o usuário está autenticado
   */
  isAuthenticated(): boolean {
    return !!this.getAuthToken();
  }
}

// Instância única do serviço
const userService = new UserService();

export default userService;
export type { User, Role, UserGroup, CreateUserData, CreateRoleData };
