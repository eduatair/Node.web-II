# SQL Injection: O que é e como se proteger

## O que é SQL Injection?

**SQL Injection** (Injeção de SQL) é uma vulnerabilidade de segurança que permite que atacantes insiram ou "injetem" código SQL malicioso em consultas de banco de dados executadas por uma aplicação. Essa vulnerabilidade ocorre quando a aplicação aceita entrada de dados do usuário e a concatena diretamente em uma string SQL, sem a devida validação ou tratamento.

### Como funciona o ataque?

Quando um desenvolvedor constrói consultas SQL concatenando strings com dados fornecidos pelo usuário, ele cria uma brecha de segurança. O atacante pode manipular esses dados para alterar a lógica da consulta SQL original.

#### Exemplo de código vulnerável:

```javascript
// CÓDIGO VULNERÁVEL - NUNCA USE ASSIM!
let nome = req.body.nome;
let sql = `SELECT * FROM usuarios WHERE nome = '${nome}'`;
await conn.query(sql);
```

#### Cenário de ataque:

Se um usuário mal-intencionado inserir o seguinte valor no campo `nome`:
```
' OR '1'='1
```

A consulta SQL resultante seria:
```sql
SELECT * FROM usuarios WHERE nome = '' OR '1'='1'
```

Como `'1'='1'` é sempre verdadeiro, essa consulta retornaria **todos os registros** da tabela usuarios, permitindo que o atacante acesse dados de todos os usuários.

### Tipos de SQL Injection

1. **In-Band SQL Injection (Clássica)**
   - O atacante usa o mesmo canal de comunicação para lançar o ataque e obter resultados
   - É o tipo mais comum e fácil de explorar
   - Inclui ataques baseados em erros e UNION-based

2. **Blind SQL Injection**
   - O atacante não vê os resultados diretamente, mas pode inferir informações
   - Baseada em respostas verdadeiro/falso da aplicação
   - Mais lenta, mas igualmente perigosa

3. **Out-of-Band SQL Injection**
   - Usa canais diferentes para o ataque e para obter os resultados
   - Depende de recursos do banco de dados (como requisições HTTP ou DNS)

### Consequências de um ataque SQL Injection

- **Vazamento de dados**: Acesso a informações sensíveis como senhas, dados pessoais, cartões de crédito
- **Modificação de dados**: Alteração, inserção ou exclusão de registros
- **Destruição de dados**: Comandos como `DROP TABLE` podem destruir tabelas inteiras
- **Bypass de autenticação**: Acesso não autorizado a sistemas administrativos
- **Execução de comandos do sistema**: Em alguns casos, execução de comandos no servidor

---

## Como proteger contra SQL Injection

### 1. Usar Prepared Statements (Consultas Parametrizadas)

A maneira mais eficaz de prevenir SQL Injection é usar **prepared statements** com placeholders. Em vez de concatenar valores diretamente na string SQL, usamos marcadores de posição (?) e passamos os valores separadamente.

#### Código SEGURO com Prepared Statements:

```javascript
// CÓDIGO SEGURO - USE DESTA FORMA
let nome = req.body.nome;
let telefone = req.body.telefone;
let email = req.body.email;

// Os placeholders (?) são substituídos pelos valores de forma segura
let sql = 'INSERT INTO pessoa (nome, telefone, email) VALUES (?, ?, ?)';
await conn.query(sql, [nome, telefone, email]);
```

### Como os Prepared Statements funcionam?

1. A consulta SQL é enviada ao banco de dados com os placeholders (?)
2. O banco de dados compila a estrutura da consulta
3. Os valores são enviados separadamente e tratados como **dados**, não como código SQL
4. Mesmo que um valor contenha comandos SQL, eles serão tratados como texto literal

### Exemplo prático da proteção

Se um atacante tentar injetar código malicioso no campo nome:
```
'; DROP TABLE pessoa; --
```

**Sem proteção (vulnerável):**
```sql
INSERT INTO pessoa (nome) VALUES (''); DROP TABLE pessoa; --')
```
A tabela seria destruída!

**Com proteção (prepared statement):**
O valor é tratado como texto literal. O banco de dados insere exatamente o texto `'; DROP TABLE pessoa; --` como o nome da pessoa, sem executar o comando SQL.

---

## Implementação da Proteção no Projeto

### Antes (Código Vulnerável):

```javascript
exports.post = async (req, res, next) => {
    const conn = await connect();
    let { nome, telefone } = req.body;
    
    // VULNERÁVEL - Concatenação direta de strings
    let sql = `INSERT INTO pessoa (nome, telefone) 
               VALUES ('${nome}', '${telefone}')`;
    await conn.query(sql);
    res.status(201).send(`{"resultado": true}`);
};
```

### Depois (Código Seguro):

```javascript
exports.post = async (req, res, next) => {
    try {
        const conn = await connect();
        let { nome, telefone, email } = req.body;
        
        // SEGURO - Prepared statement com placeholders
        let sql = 'INSERT INTO pessoa (nome, telefone, email) VALUES (?, ?, ?)';
        await conn.query(sql, [nome, telefone, email]);
        
        res.status(201).send({ resultado: true, mensagem: 'Pessoa cadastrada com sucesso!' });
    } catch (error) {
        console.error('Erro ao inserir pessoa:', error);
        res.status(500).send({ error: 'Erro ao cadastrar pessoa' });
    }
};
```

### Todas as operações protegidas:

| Operação | Código Seguro |
|----------|---------------|
| **INSERT** | `INSERT INTO pessoa (nome, telefone, email) VALUES (?, ?, ?)` |
| **UPDATE** | `UPDATE pessoa SET nome = ?, telefone = ?, email = ? WHERE idpessoa = ?` |
| **DELETE** | `DELETE FROM pessoa WHERE idpessoa = ?` |
| **SELECT** | `SELECT * FROM pessoa WHERE idpessoa = ?` |

---

## Outras Boas Práticas de Segurança

Além de usar prepared statements, recomenda-se:

1. **Validação de entrada**: Verificar se os dados estão no formato esperado
2. **Princípio do menor privilégio**: O usuário do banco deve ter apenas as permissões necessárias
3. **Ocultar mensagens de erro**: Não expor detalhes do banco de dados em erros
4. **Usar ORM**: Frameworks como Sequelize, Prisma ou TypeORM já possuem proteção integrada
5. **WAF (Web Application Firewall)**: Pode detectar e bloquear tentativas de SQL Injection

---

## Conclusão

O SQL Injection é uma das vulnerabilidades mais perigosas e comuns em aplicações web, mas também é uma das mais fáceis de prevenir. O uso de **prepared statements** (consultas parametrizadas) é a defesa mais eficaz contra esse tipo de ataque.

No projeto em questão, todas as operações CRUD foram atualizadas para utilizar prepared statements, garantindo que os dados fornecidos pelos usuários sejam tratados como valores literais e nunca como código SQL executável.

### Referências

- [OWASP - SQL Injection](https://owasp.org/www-community/attacks/SQL_Injection)
- [OWASP - SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [MySQL2 Documentation - Prepared Statements](https://github.com/sidorares/node-mysql2)