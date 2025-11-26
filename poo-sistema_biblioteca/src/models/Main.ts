import Prompt from "prompt-sync";
import { Biblioteca } from "./Biblioteca";
import { Membro } from "./Membro";
import { Livro } from "./Livro";
import { GerenciadorArquivos } from "../utils/GerenciadorArquivos";

const teclado = Prompt();
const biblioteca = new Biblioteca();

function main() {
    let executando = true

    while (executando) {
        console.log(`\n=== SISTEMA DE BIBLIOTECA ===
1. Adicionar Livro
2. Adicionar Membro\n
3. Listar Livros Disponíveis
4. Listar Membros\n
5. Realizar Empréstimo
6. Devolver Livro\n
7. Listar Emprestimos Ativos\n
8. Alterar Livro
9. Alterar Membro\n
10. Remover Livro
11. Remover Membro\n
12. Histórico de Empréstimos\n

0. Sair
=============================
            `)

        const opcao: number = +teclado("Escolha uma opção: ");

        switch (opcao) {

            case 1:
                const titulo = teclado("Título: ");
                const autor = teclado("Autor: ");
                const ISBN = teclado("ISBN: ");
                const ano = +teclado("Ano: ");
                
                const livro = new Livro(titulo, autor, ISBN, ano);
                biblioteca.adicionarLivro(livro);
                break;

            case 2:
                const nome = teclado("Nome: ");
                const endereco = teclado("Endereço: ");
                const telefone = teclado("Telefone: ");
                const matricula = teclado("Matrícula: ");
                
                const membro = new Membro(nome, endereco, telefone, matricula);
                biblioteca.adicionarMembro(membro);
                break;

            case 3:
                const listagemLivrosDisponiveis = biblioteca.listarLivrosDisponiveis()
                console.log(listagemLivrosDisponiveis) 
                +teclado('\n Pressione ENTER para continuar ...')
                break;
                
            case 4:
                const listagemMembros = biblioteca.listarMembros()
                console.log(listagemMembros)
                +teclado('\n Pressione ENTER para continuar ...')
                break;

            case 5:
                const ISBNEmprestado = teclado('Digite o ISBN do livro: ').toString() ||'';
                const livroEmprestado = biblioteca.buscarLivroPorISBN(ISBNEmprestado)

                if(livroEmprestado) {
                    const matriculaMembroEmprestado = teclado('Digite a Matricula do Membro: ') ||'';
                    const membroEmprestado = biblioteca.buscarMembroPorMatricula(matriculaMembroEmprestado)
                    
                    if(membroEmprestado) {
                        biblioteca.realizarEmprestimo(livroEmprestado, membroEmprestado)
                    } else {
                        console.log('Membro não encontrado');
                    }
                } else {
                    console.log('Livro não Encontrado');
                }
                teclado('\n Pressione ENTER para continuar...')
            break;

            case 6:
                console.log("\n--- Devolução de Livro ---");
                const ISBNDevolucao = teclado('Digite o ISBN do livro: ')|| '';
                const LivroDevolucao = biblioteca.buscarLivroPorISBN(ISBNDevolucao)
                
                if(LivroDevolucao) {
                    biblioteca.realizarDevolucao(LivroDevolucao)
                } else {
                    console.log("Livro não encontrado!");
                }
                teclado('\n Pressione ENTER pra continuar...')
                break;
                
            case 7:
                const listagemEmprestimos = biblioteca.listarEmprestimos()
                console.log(listagemEmprestimos)
                teclado('\n Pressione ENTER para continuar ...')
                break;
            
            case 8:
                console.log('\n--- Atualizar Livro ---');
                const isbnAtualizar = teclado('Digite o ISBN do livro a ser editado: ') || '';
                const livroParaEditar = biblioteca.buscarLivroPorISBN(isbnAtualizar);

                if (livroParaEditar) {
                    console.log(`\nEditando: ${livroParaEditar.titulo}`);
                    console.log('(Deixe em branco e dê ENTER para manter o valor atual)');

                    // Lógica: Se o usuário digitar algo, usa o novo. Se deixar vazio (||), usa o antigo.
                    const novoTitulo = teclado(`Novo Título [${livroParaEditar.titulo}]: `) || livroParaEditar.titulo;
                    const novoAutor = teclado(`Novo Autor [${livroParaEditar.autor}]: `) || livroParaEditar.autor;
                    
                    const anoInput = teclado(`Novo Ano [${livroParaEditar.anoPublicacao}]: `);
                    const novoAno = anoInput ? parseInt(anoInput) : livroParaEditar.anoPublicacao;

                    biblioteca.atualizarLivro(isbnAtualizar, novoTitulo, novoAutor, novoAno);
                } else {
                    console.log('Livro não encontrado!');
                }
                
                teclado('\nPressione ENTER para continuar...');
                break;
            case 9:
                console.log('\n--- Atualizar Membro ---');
                const matriculaAtualizar = teclado('Digite a matrícula do membro a ser editado: ') || '';
                const membroParaEditar = biblioteca.buscarMembroPorMatricula(matriculaAtualizar);

                if (membroParaEditar) {
                    console.log(`\nEditando: ${membroParaEditar.nome}`);
                    console.log('(Deixe em branco e dê ENTER para manter o valor atual)');

                    const novoNome = teclado(`Novo Nome [${membroParaEditar.nome}]: `) || membroParaEditar.nome;
                    const novoEndereco = teclado(`Novo Endereço [${membroParaEditar.endereco}]: `) || membroParaEditar.endereco;
                    const novoTelefone = teclado(`Novo Telefone [${membroParaEditar.telefone}]: `) || membroParaEditar.telefone;

                    biblioteca.atualizarMembro(matriculaAtualizar, novoNome, novoEndereco, novoTelefone);
                } else {
                    console.log('Membro não encontrado!');
                }
                
                teclado('\nPressione ENTER para continuar...');
                break;
            
            case 10:
            console.log('\n--- Remover Livro ---');
                const isbnRemover = teclado('Digite o ISBN do livro a ser removido: ') || '';
                biblioteca.removerLivro(isbnRemover);
                teclado('\nPressione ENTER para continuar ...');
                break;

            case 11:
                console.log('\n--- Remover Membro ---');
                const matriculaRemover = teclado('Digite a matrícula do membro a ser removido: ') || '';
                biblioteca.removerMembro(matriculaRemover);
                teclado('\nPressione ENTER para continuar ...');
                break;
            
            case 12:
                const historico = biblioteca.listarHistoricoEmprestimos();
                console.log(historico);
                teclado('\nPressione ENTER para continuar ...');
                break;


            case 0:
                executando = false;
                console.log('Saindo do sistema...');
                break;

            default:
                console.log("❌ Opção inválida!");
        }
    }
}
main();