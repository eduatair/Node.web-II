# Sistema de Cadastro de Pessoas

Projeto desenvolvido como trabalho acadêmico para a disciplina de Desenvolvimento Web.

## 🚀 Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js 5.2.1** - Framework web
- **MySQL2** - Driver MySQL com suporte a Promises
- **CORS** - Middleware para requisições cross-origin

### Frontend
- **HTML5** - Estrutura das páginas
- **CSS3** - Estilização customizada
- **JavaScript (Vanilla)** - Lógica do frontend
- **Bootstrap 5.3.2** - Framework CSS para design responsivo
- **Bootstrap Icons** - Biblioteca de ícones

## 📁 Estrutura do Projeto

```
projeto-node/
├── server.js                 # Ponto de entrada do servidor
├── package.json              # Dependências do projeto
├── src/
│   ├── index.js              # Exporta rotas para o app
│   ├── pessoaRoute.js        # Definição das rotas REST
│   └── pessoaController.js   # Controladores e lógica de negócio
├── public/
│   ├── index.html            # Interface do usuário
│   ├── index.css             # Estilos customizados
│   └── index.js              # JavaScript do frontend
└── documentacao_sql_injection.md  # Documentação sobre SQL Injection
```

## 📋 Funcionalidades

### CRUD Completo de Pessoas
- ✅ **Listar** todas as pessoas (GET /pessoa)
- ✅ **Buscar** pessoa por ID (GET /pessoa/:id)
- ✅ **Cadastrar** nova pessoa (POST /pessoa)
- ✅ **Editar** pessoa existente (PUT /pessoa/:id)
- ✅ **Excluir** pessoa (DELETE /pessoa/:id)

### Campos cadastrais
- Nome
- Telefone
- E-mail

### Interface
- Design moderno e responsivo com Bootstrap 5
- Tabela com listagem de todos os registros
- Modal para cadastro e edição
- Modal de confirmação para exclusão
- Validação de campos no frontend
- Mensagens de feedback (toast notifications)

## 🔒 Segurança

### Proteção contra SQL Injection

O projeto implementa **prepared statements** (consultas parametrizadas) para prevenir ataques de SQL Injection.

**Antes (vulnerável):**
```javascript
let sql = `INSERT INTO pessoa (nome) VALUES ('${nome}')`;
```

**Depois (seguro):**
```javascript
let sql = 'INSERT INTO pessoa (nome, telefone, email) VALUES (?, ?, ?)';
await conn.query(sql, [nome, telefone, email]);
```

## 🛠️ Como Executar

### Pré-requisitos
- Node.js instalado (versão 14 ou superior)
- Acesso ao banco de dados MySQL

### Instalação

1. Clone ou extraia o projeto
```bash
cd projeto-node
```

2. Instale as dependências
```bash
npm install
```

3. Execute o servidor
```bash
node server.js
```

4. Acesse no navegador
```
http://localhost:3333
```

## 📡 API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/pessoa` | Lista todas as pessoas |
| GET | `/pessoa/:id` | Busca pessoa por ID |
| POST | `/pessoa` | Cadastra nova pessoa |
| PUT | `/pessoa/:id` | Atualiza pessoa existente |
| DELETE | `/pessoa/:id` | Remove pessoa |

### Exemplo de payload (POST/PUT)
```json
{
    "nome": "João Silva",
    "telefone": "11999999999",
    "email": "joao@email.com"
}
```

## 📚 Documentação

A documentação completa sobre SQL Injection e como o projeto se protege contra este ataque está disponível no arquivo `documentacao_sql_injection.md`.

## 👨‍🏫 Autor

Projeto desenvolvido para fins acadêmicos na disciplina de Desenvolvimento Web.

---
