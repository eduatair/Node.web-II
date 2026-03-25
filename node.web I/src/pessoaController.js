// pessoaController.js
const mysql = require("mysql2/promise");

// ----- Conexão com o banco -----
async function connect() {
    if (global.connection && global.connection.state !== 'disconnected')
        return global.connection;

    const connection = await mysql.createConnection({
        host: '54.91.193.137',
        user: 'libertas',
        password: '123456',
        database: 'libertas5per'
    });

    console.log("Conectou no MySQL!");
    global.connection = connection;
    return connection;
}

// ----- LISTAR TODAS AS PESSOAS -----
exports.get = async (req, res) => {
    try {
        const conn = await connect();
        const [rows] = await conn.query('SELECT idpessoa, nome, telefone, email FROM pessoa ORDER BY nome;');
        res.status(200).send(rows);
    } catch (err) {
        console.error('Erro ao listar pessoas:', err);
        res.status(500).send({ error: 'Erro ao listar pessoas' });
    }
};

// ----- INSERIR NOVA PESSOA -----
exports.post = async (req, res) => {
    try {
        const conn = await connect();
        const { nome, telefone, email } = req.body;
        await conn.query('INSERT INTO pessoa(nome, telefone, email) VALUES (?, ?, ?)', [nome, telefone, email]);
        res.status(201).send({ resultado: true, mensagem: 'Pessoa cadastrada com sucesso!' });
    } catch (err) {
        console.error('Erro ao inserir pessoa:', err);
        res.status(500).send({ error: 'Erro ao cadastrar pessoa' });
    }
};

// ----- ATUALIZAR PESSOA -----
exports.put = async (req, res) => {
    try {
        const conn = await connect();
        const id = req.params.id;
        const { nome, telefone, email } = req.body;
        await conn.query('UPDATE pessoa SET nome = ?, telefone = ?, email = ? WHERE idpessoa = ?', [nome, telefone, email, id]);
        res.status(200).send({ resultado: true, mensagem: 'Pessoa atualizada com sucesso!' });
    } catch (err) {
        console.error('Erro ao atualizar pessoa:', err);
        res.status(500).send({ error: 'Erro ao atualizar pessoa' });
    }
};

// ----- EXCLUIR PESSOA -----
exports.delete = async (req, res) => {
    try {
        const conn = await connect();
        const id = req.params.id;
        await conn.query('DELETE FROM pessoa WHERE idpessoa = ?', [id]);
        res.status(200).send({ resultado: true, mensagem: 'Pessoa excluída com sucesso!' });
    } catch (err) {
        console.error('Erro ao excluir pessoa:', err);
        res.status(500).send({ error: 'Erro ao excluir pessoa' });
    }
};

// ----- BUSCAR PESSOA POR ID -----
exports.getById = async (req, res) => {
    try {
        const conn = await connect();
        const id = req.params.id;
        const [rows] = await conn.query('SELECT idpessoa, nome, telefone, email FROM pessoa WHERE idpessoa = ?', [id]);
        if (rows.length > 0) {
            res.status(200).send(rows[0]);
        } else {
            res.status(404).send({ resultado: false, mensagem: 'Pessoa não encontrada' });
        }
    } catch (err) {
        console.error('Erro ao buscar pessoa:', err);
        res.status(500).send({ error: 'Erro ao buscar pessoa' });
    }
};