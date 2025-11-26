import { Biblioteca } from "../src/models/Biblioteca";
import { Livro } from "../src/models/Livro";
import { Membro } from "../src/models/Membro";

// DICA: Como sua biblioteca salva arquivos reais, esses testes vão criar/alterar
// os arquivos na pasta 'dados'. Em um cenário profissional, usaríamos "Mocks",
// mas para este trabalho, isso é aceitável.

describe('Sistema de Biblioteca', () => {
    let biblioteca: Biblioteca;

    beforeEach(() => {
        biblioteca = new Biblioteca();
    });

    test('Deve cadastrar e encontrar um livro pelo seu ISBN', () => {
        // Cenário
        const isbnTeste = 'TESTE-123';
        const livro = new Livro('Livro de Teste', 'Autor Teste', isbnTeste, 2024);

        // Execução
        biblioteca.adicionarLivro(livro);
        
        const livroEncontrado = biblioteca.buscarLivroPorISBN(isbnTeste);

        // Validação
        expect(livroEncontrado).toBeDefined();
        expect(livroEncontrado?.titulo).toBe('Livro de Teste');
        expect(livroEncontrado?.emprestado).toBe(false);
    });

    test('Deve adicionar e encontrar um membro pela sua matricula', () => {
        // Cenário
        const matriculaTeste = 'MAT-TESTE';
        const membro = new Membro('Gabriel Teste', 'Pelotas, RS', '55984840000', matriculaTeste);

        // Execução
        biblioteca.adicionarMembro(membro);
        
        const membroEncontrado = biblioteca.buscarMembroPorMatricula(matriculaTeste);

        // Validação
        expect(membroEncontrado).toBeDefined();
        expect(membroEncontrado?.matricula).toBe(matriculaTeste);
    });

    // Teste 3: Lógica de Empréstimo (Sucesso)
    test('Deve realizar o empréstimo de livro disponível', () => {
        // Cenário
        const livro = new Livro('Livro Disponivel', 'Autor', 'ISBN-LIVRE', 2020);
        const membro = new Membro('Membro Ativo', 'Endereço', 'Tel', 'MAT-ATIVO');

        biblioteca.adicionarLivro(livro);
        biblioteca.adicionarMembro(membro);

        // Execução
        biblioteca.realizarEmprestimo(livro, membro);

        // Validação
        expect(livro.emprestado).toBe(true);
    });

    // Teste 4: Lógica de Bloqueio (Falha Esperada)
    test('NÃO deve permitir emprestimo de livro que já está emprestado', () => {
        // Cenário
        const livro = new Livro('Livro Disputado', 'Autor', 'ISBN-DISPUTA', 2021);
        const membro1 = new Membro('Primeiro', 'End', 'Tel', 'M1');
        const membro2 = new Membro('Segundo', 'End', 'Tel', 'M2');

        biblioteca.adicionarLivro(livro);
        biblioteca.adicionarMembro(membro1);
        biblioteca.adicionarMembro(membro2);

        biblioteca.realizarEmprestimo(livro, membro1);
        expect(livro.emprestado).toBe(true); 

        biblioteca.realizarEmprestimo(livro, membro2);

        // Validação
        expect(livro.emprestado).toBe(true);
        
    });
});