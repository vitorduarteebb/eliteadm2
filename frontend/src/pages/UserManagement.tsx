/**
 * 👥 Gerenciamento de Usuários - PortalAuto Modern
 * Módulo exclusivo para administradores gerenciarem usuários e papéis
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { useMediaQuery } from 'react-responsive';
import userService, { User, Role, CreateUserData, CreateRoleData } from '../services/userService';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  useTheme,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  People as PeopleIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Security as SecurityIcon,
  PersonAdd as PersonAddIcon,
  Group as GroupIcon,
  AdminPanelSettings as AdminIcon,
  Person as PersonIcon,
  School as SchoolIcon,
  SupervisorAccount as SupervisorIcon,
} from '@mui/icons-material';
import { Navigate } from 'react-router-dom';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`user-tabpanel-${index}`}
      aria-labelledby={`user-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}



const UserManagement: React.FC = () => {
  const { user, isAdmin, canManageUsers } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery({ maxWidth: 768 });

  const [tabValue, setTabValue] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados dos diálogos
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState<'user' | 'role'>('user');
  const [editingItem, setEditingItem] = useState<User | Role | null>(null);
  
  // Estados dos formulários
  const [userForm, setUserForm] = useState<{
    username: string;
    full_name: string;
    email: string;
    password: string;
    role: 'admin' | 'manager' | 'instructor' | 'student' | 'supervisor' | 'coordinator';
    is_active: boolean;
  }>({
    username: '',
    full_name: '',
    email: '',
    password: '',
    role: 'student',
    is_active: true,
  });

  const [roleForm, setRoleForm] = useState<{
    name: string;
    description: string;
    access_level: number;
    can_manage_users: boolean;
    can_manage_roles: boolean;
    can_manage_courses: boolean;
    can_view_reports: boolean;
    can_manage_system: boolean;
    is_active: boolean;
  }>({
    name: '',
    description: '',
    access_level: 1,
    can_manage_users: false,
    can_manage_roles: false,
    can_manage_courses: false,
    can_view_reports: false,
    can_manage_system: false,
    is_active: true,
  });

  // Estado do Snackbar
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // Carregar dados da API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Carregar usuários e papéis da API
        const [usersData, rolesData] = await Promise.all([
          userService.getUsers(),
          userService.getRoles()
        ]);

        setUsers(usersData);
        setRoles(rolesData);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        showSnackbar('Erro ao carregar dados da API', 'error');
        
        // Fallback para dados simulados se a API falhar
        const fallbackUsers: User[] = [
          {
            id: '1',
            username: 'admin',
            full_name: 'Administrador',
            email: 'admin@portalauto.com',
            role: 'admin',
            is_active: true,
            last_login: new Date(),
            date_joined: new Date(),
          },
        ];

        const fallbackRoles: Role[] = [
          {
            id: '1',
            name: 'Administrador',
            description: 'Acesso total ao sistema',
            access_level: 10,
            can_manage_users: true,
            can_manage_roles: true,
            can_manage_courses: true,
            can_view_reports: true,
            can_manage_system: true,
            is_active: true,
          },
        ];

        setUsers(fallbackUsers);
        setRoles(fallbackRoles);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenDialog = (type: 'user' | 'role', item?: User | Role) => {
    setDialogType(type);
    setEditingItem(item || null);
    
    if (type === 'user') {
              if (item) {
          const user = item as User;
          setUserForm({
            username: user.username,
            full_name: user.full_name,
            email: user.email,
            password: '',
            role: user.role as 'admin' | 'manager' | 'instructor' | 'student' | 'supervisor' | 'coordinator',
            is_active: user.is_active,
          });
      } else {
        setUserForm({
          username: '',
          full_name: '',
          email: '',
          password: '',
          role: 'student',
          is_active: true,
        });
      }
    } else {
      if (item) {
        const role = item as Role;
        setRoleForm({
          name: role.name,
          description: role.description,
          access_level: role.access_level,
          can_manage_users: role.can_manage_users,
          can_manage_roles: role.can_manage_roles,
          can_manage_courses: role.can_manage_courses,
          can_view_reports: role.can_view_reports,
          can_manage_system: role.can_manage_system,
          is_active: role.is_active,
        });
      } else {
        setRoleForm({
          name: '',
          description: '',
          access_level: 1,
          can_manage_users: false,
          can_manage_roles: false,
          can_manage_courses: false,
          can_view_reports: false,
          can_manage_system: false,
          is_active: true,
        });
      }
    }
    
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingItem(null);
  };

  const handleSave = async () => {
    try {
      if (dialogType === 'user') {
        if (editingItem) {
          // Atualizar usuário existente
          const userData: Partial<CreateUserData> = {
            username: userForm.username,
            full_name: userForm.full_name,
            email: userForm.email,
            role: userForm.role,
            is_active: userForm.is_active,
          };
          
          await userService.updateUser(editingItem.id, userData);
          showSnackbar('Usuário atualizado com sucesso!', 'success');
        } else {
          // Criar novo usuário
          const userData: CreateUserData = {
            username: userForm.username,
            full_name: userForm.full_name,
            email: userForm.email,
            password: userForm.password,
            role: userForm.role,
            is_active: userForm.is_active,
          };
          
          await userService.createUser(userData);
          showSnackbar('Usuário criado com sucesso!', 'success');
        }
      } else {
        if (editingItem) {
          // Atualizar papel existente
          const roleData: Partial<CreateRoleData> = {
            name: roleForm.name,
            description: roleForm.description,
            access_level: roleForm.access_level,
            can_manage_users: roleForm.can_manage_users,
            can_manage_roles: roleForm.can_manage_roles,
            can_manage_courses: roleForm.can_manage_courses,
            can_view_reports: roleForm.can_view_reports,
            can_manage_system: roleForm.can_manage_system,
            is_active: roleForm.is_active,
          };
          
          await userService.updateRole(editingItem.id, roleData);
          showSnackbar('Papel atualizado com sucesso!', 'success');
        } else {
          // Criar novo papel
          const roleData: CreateRoleData = {
            name: roleForm.name,
            description: roleForm.description,
            access_level: roleForm.access_level,
            can_manage_users: roleForm.can_manage_users,
            can_manage_roles: roleForm.can_manage_roles,
            can_manage_courses: roleForm.can_manage_courses,
            can_view_reports: roleForm.can_view_reports,
            can_manage_system: roleForm.can_manage_system,
            is_active: roleForm.is_active,
          };
          
          await userService.createRole(roleData);
          showSnackbar('Papel criado com sucesso!', 'success');
        }
      }
      
      // Recarregar dados após salvar
      const loadData = async () => {
        try {
          const [usersData, rolesData] = await Promise.all([
            userService.getUsers(),
            userService.getRoles()
          ]);
          setUsers(usersData);
          setRoles(rolesData);
        } catch (error) {
          console.error('Erro ao recarregar dados:', error);
        }
      };
      
      await loadData();
      handleCloseDialog();
    } catch (error: any) {
      console.error('Erro ao salvar:', error);
      showSnackbar(`Erro ao ${editingItem ? 'atualizar' : 'criar'} ${dialogType === 'user' ? 'usuário' : 'papel'}: ${error.message || 'Erro desconhecido'}`, 'error');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await userService.deleteUser(userId);
      showSnackbar('Usuário excluído com sucesso!', 'success');
      
      // Recarregar lista de usuários
      const usersData = await userService.getUsers();
      setUsers(usersData);
    } catch (error: any) {
      console.error('Erro ao excluir usuário:', error);
      showSnackbar(`Erro ao excluir usuário: ${error.message || 'Erro desconhecido'}`, 'error');
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    try {
      await userService.deleteRole(roleId);
      showSnackbar('Papel excluído com sucesso!', 'success');
      
      // Recarregar lista de papéis
      const rolesData = await userService.getRoles();
      setRoles(rolesData);
    } catch (error: any) {
      console.error('Erro ao excluir papel:', error);
      showSnackbar(`Erro ao excluir papel: ${error.message || 'Erro desconhecido'}`, 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getRoleIcon = (roleName: string) => {
    switch (roleName.toLowerCase()) {
      case 'admin':
        return <AdminIcon />;
      case 'manager':
        return <SupervisorIcon />;
      case 'instructor':
        return <SchoolIcon />;
      case 'student':
        return <PersonIcon />;
      case 'supervisor':
        return <SupervisorIcon />;
      case 'coordinator':
        return <GroupIcon />;
      default:
        return <PersonIcon />;
    }
  };

  const getDialogTitle = () => {
    if (dialogType === 'user') {
      return editingItem ? 'Editar Usuário' : 'Novo Usuário';
    } else {
      return editingItem ? 'Editar Papel' : 'Novo Papel';
    }
  };

  const renderDialogContent = () => {
    if (dialogType === 'user') {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            label="Nome de Usuário"
            fullWidth
            value={userForm.username}
            onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
            disabled={!!editingItem}
          />
          <TextField
            label="Nome Completo"
            fullWidth
            value={userForm.full_name}
            onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            value={userForm.email}
            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
          />
          {!editingItem && (
            <TextField
              label="Senha"
              type="password"
              fullWidth
              value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
            />
          )}
          <FormControl fullWidth>
            <InputLabel>Papel</InputLabel>
            <Select
              value={userForm.role}
              onChange={(e) => setUserForm({ ...userForm, role: e.target.value as 'admin' | 'manager' | 'instructor' | 'student' | 'supervisor' | 'coordinator' })}
            >
              <MenuItem value="admin">Administrador</MenuItem>
              <MenuItem value="manager">Gerente</MenuItem>
              <MenuItem value="instructor">Instrutor</MenuItem>
              <MenuItem value="student">Aluno</MenuItem>
              <MenuItem value="supervisor">Supervisor</MenuItem>
              <MenuItem value="coordinator">Coordenador</MenuItem>
            </Select>
          </FormControl>
          <FormControlLabel
            control={
              <Switch
                checked={userForm.is_active}
                onChange={(e) => setUserForm({ ...userForm, is_active: e.target.checked })}
              />
            }
            label="Usuário Ativo"
          />
        </Box>
      );
    } else {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            label="Nome do Papel"
            fullWidth
            value={roleForm.name}
            onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
          />
          <TextField
            label="Descrição"
            fullWidth
            multiline
            rows={2}
            value={roleForm.description}
            onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
          />
          <TextField
            label="Nível de Acesso (1-10)"
            type="number"
            fullWidth
            inputProps={{ min: 1, max: 10 }}
            value={roleForm.access_level}
            onChange={(e) => setRoleForm({ ...roleForm, access_level: parseInt(e.target.value) || 1 })}
          />
          
          <Typography variant="subtitle2" sx={{ mt: 2 }}>Permissões:</Typography>
          
          <FormControlLabel
            control={
              <Switch
                checked={roleForm.can_manage_users}
                onChange={(e) => setRoleForm({ ...roleForm, can_manage_users: e.target.checked })}
              />
            }
            label="Gerenciar Usuários"
          />
          <FormControlLabel
            control={
              <Switch
                checked={roleForm.can_manage_roles}
                onChange={(e) => setRoleForm({ ...roleForm, can_manage_roles: e.target.checked })}
              />
            }
            label="Gerenciar Papéis"
          />
          <FormControlLabel
            control={
              <Switch
                checked={roleForm.can_manage_courses}
                onChange={(e) => setRoleForm({ ...roleForm, can_manage_courses: e.target.checked })}
              />
            }
            label="Gerenciar Cursos"
          />
          <FormControlLabel
            control={
              <Switch
                checked={roleForm.can_view_reports}
                onChange={(e) => setRoleForm({ ...roleForm, can_view_reports: e.target.checked })}
              />
            }
            label="Visualizar Relatórios"
          />
          <FormControlLabel
            control={
              <Switch
                checked={roleForm.can_manage_system}
                onChange={(e) => setRoleForm({ ...roleForm, can_manage_system: e.target.checked })}
              />
            }
            label="Gerenciar Sistema"
          />
          <FormControlLabel
            control={
              <Switch
                checked={roleForm.is_active}
                onChange={(e) => setRoleForm({ ...roleForm, is_active: e.target.checked })}
              />
            }
            label="Papel Ativo"
          />
        </Box>
      );
    }
  };

  // Verificar se o usuário tem permissão para gerenciar usuários
  if (!user || (!isAdmin && !canManageUsers)) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" color="text.secondary">
          Carregando...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography
            variant={isMobile ? 'h4' : 'h3'}
            component="h1"
            fontWeight="600"
            gutterBottom
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            👥 Gerenciamento de Usuários
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Gerencie usuários, papéis e permissões do sistema
          </Typography>
        </Box>
      </motion.div>

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab 
              label="Usuários" 
              icon={<PeopleIcon />}
              iconPosition="start"
            />
            <Tab 
              label="Papéis" 
              icon={<SecurityIcon />}
              iconPosition="start"
            />
          </Tabs>
        </Box>

        {/* Usuários */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Lista de Usuários</Typography>
            <Button
              variant="contained"
              startIcon={<PersonAddIcon />}
              onClick={() => handleOpenDialog('user')}
            >
              Novo Usuário
            </Button>
          </Box>

          {users.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                Nenhum usuário encontrado
              </Typography>
            </Box>
          ) : (
            <List>
              {users.map((user) => (
                <ListItem
                  key={user.id}
                  sx={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 2,
                    mb: 1,
                    '&:hover': {
                      backgroundColor: '#f8fafc',
                    },
                  }}
                >
                  <ListItemIcon>
                    {getRoleIcon(user.role)}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle1" fontWeight="600">
                          {user.full_name}
                        </Typography>
                        <Chip 
                          label={user.role} 
                          size="small" 
                          color="primary" 
                          variant="outlined"
                        />
                        {!user.is_active && (
                          <Chip 
                            label="Inativo" 
                            size="small" 
                            color="default"
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <Typography variant="body2" color="text.secondary">
                        {user.email} • @{user.username}
                      </Typography>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton 
                        size="small" 
                        color="primary"
                        onClick={() => handleOpenDialog('user', user)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </TabPanel>

        {/* Papéis */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Lista de Papéis</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog('role')}
            >
              Novo Papel
            </Button>
          </Box>

          {roles.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                Nenhum papel encontrado
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {roles.map((role) => (
                <Grid item xs={12} sm={6} md={4} key={role.id}>
                  <Card
                    sx={{
                      height: '100%',
                      border: '1px solid #e2e8f0',
                      '&:hover': {
                        boxShadow: theme.shadows[4],
                      },
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        {getRoleIcon(role.name)}
                        <Box sx={{ ml: 2 }}>
                          <Typography variant="h6" fontWeight="600">
                            {role.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Nível {role.access_level}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {role.description}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                        {role.can_manage_users && <Chip label="Usuários" size="small" />}
                        {role.can_manage_roles && <Chip label="Papéis" size="small" />}
                        {role.can_manage_courses && <Chip label="Cursos" size="small" />}
                        {role.can_view_reports && <Chip label="Relatórios" size="small" />}
                        {role.can_manage_system && <Chip label="Sistema" size="small" />}
                      </Box>
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Chip 
                          label={role.is_active ? 'Ativo' : 'Inativo'} 
                          color={role.is_active ? 'success' : 'default'} 
                          size="small" 
                        />
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton 
                            size="small" 
                            color="primary"
                            onClick={() => handleOpenDialog('role', role)}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            color="error"
                            onClick={() => handleDeleteRole(role.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>
      </Card>

      {/* Dialog para criar/editar */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {getDialogTitle()}
        </DialogTitle>
        <DialogContent>
          {renderDialogContent()}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleSave} variant="contained">
            {editingItem ? 'Atualizar' : 'Salvar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar para feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default UserManagement;
