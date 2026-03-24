# Stage 2 - Admin

## Goal

Implement login and system administration capabilities.

## Prototype pages

登录, 组织部门管理, 用户管理, 角色管理, 岗位管理, 用户组管理, 字典管理, 菜单管理, 配置管理, 登录日志, 操作日志

## API scope

Auth, RBAC, org structure, audit logs.

## Data model

User, Role, Department, Post, UserGroup, Menu, Permission, AuditLog.

## Task breakdown

- Login workflow
- Menu-driven admin pages
- CRUD contracts and permissions

## Test checklist

- Auth and permission tests
- Admin CRUD flow tests

## Definition of done

Admin users can sign in and manage core organizational metadata.

## Current risks

Fine-grained data permission rules still need confirmation.

