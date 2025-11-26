import { Membro } from "./Membro";
import { Livro } from "./Livro";
import { Emprestimo } from "./Emprestimo";
import { GerenciadorArquivos } from "../utils/GerenciadorArquivos";


export class Biblioteca {
  private _livros : Livro[];
  private _membros : Membro[];
  private _emprestimos : Emprestimo[];

  constructor(){
    this._livros = [];
    this._membros = [];
    this._emprestimos = [];
    this.carregarDados();
  }

  // CARREGAR DADOS ------------------------------------------------------------------------
  private carregarDados(): void {
    // Carrega LIVROS
    const dadosLivros = GerenciadorArquivos.carregarDados('livros.json')

    this._livros = dadosLivros.map((dados: any) => 
    new Livro(dados._titulo, dados._autor, dados._isbn, dados._anoPublicacao)
  )
  // Ajusta o status de empréstimo
  this._livros.forEach((livro, index) => livro.emprestado = dadosLivros[index]._emprestado)

  // Carrega MEMBROS
  const dadosMembros = GerenciadorArquivos.carregarDados('membros.json')

  this._membros = dadosMembros.map((dados: any) =>
    new Membro(dados._nome, dados._endereco, dados._telefone, dados._matricula)
)
  // Carrega EMPRESTIMOS

const dadosEmprestimos = GerenciadorArquivos.carregarDados('emprestimos.json');

this._emprestimos = dadosEmprestimos.map((dados: any) => {
    // Validações básicas dos dados
    if (!dados._livro || !dados._livro._isbn || !dados._membro || !dados._membro._matricula) {
        console.warn("Dados de empréstimo inválidos:", dados);
        return null;
    }

    const livro = this._livros.find(l => l.isbn === dados._livro._isbn);
    const membro = this._membros.find(m => m.matricula === dados._membro._matricula);

    if (!livro) {
        console.warn(`Livro com ISBN ${dados._livro._isbn} não encontrado.`);
        return null;
    }

    if (!membro) {
        console.warn(`Membro com matrícula ${dados._membro._matricula} não encontrado.`);
        return null;
    }

    // Cria o empréstimo
    const emprestimo = new Emprestimo(livro, membro);
    emprestimo.dataEmprestimo = new Date(dados._dataEmprestimo);

    if (dados._dataDevolucao) {
        emprestimo.dataDevolucao = new Date(dados._dataDevolucao);
    }

    return emprestimo;
}).filter((e: any): e is Emprestimo => e !== null);

}

  // CADASTROS | Livro + Membro ------------------------------------------------------------
  public adicionarLivro(novoLivro: Livro): void {
    this._livros.push(novoLivro)
    GerenciadorArquivos.salvarDados('livros.json', this._livros)
    console.log(`📕 Livro ${novoLivro.titulo} adicionado.`)
  }

  public adicionarMembro(novoMembro: Membro): void {
    this._membros.push(novoMembro)
    GerenciadorArquivos.salvarDados('membros.json', this._membros);
    console.log(`👤 Membro ${novoMembro.nome} foi adicionado`)
  }

  // BUSCAS | Livros Disponíveis + Livro pelo ISBN + Membro pela Matrícula -----------------
  public listarLivrosDisponiveis(): string {
    console.log("\n--- Livros Disponíveis ---");
    const livrosDisponiveis = this._livros.filter((livro) => !livro.emprestado);
    if (livrosDisponiveis.length === 0) {
      return " 🚫 Não há livros disponíveis para emprestimo..."
    } 
      return livrosDisponiveis.map((livro) => livro.exibirDados()).join("\n")
  
    }

  public listarEmprestimos(): string {
    console.log("\n--- Livros Emprestados ---");
    const livrosEmprestados = this._livros.filter((livro) => livro.emprestado);
    if (livrosEmprestados.length === 0) {
      return " 🚫 Não há livros emprestados..."
    } 
      return livrosEmprestados.map((livro) => livro.exibirDados()).join("\n")
  
    }


  public listarMembros(): string {
    console.log("\n--- Membros ---");
    if (this._membros.length === 0) {
      return " 🚫 Não há membros cadastrados..."
    } 
      return this._membros.map((membro) => membro.exibirDados()).join("\n")
  }

  public buscarLivroPorISBN(isbn: string): Livro | undefined {
    return this._livros.find(livro => livro.isbn === isbn)
  }

  public buscarMembroPorMatricula(matricula: string): Membro | undefined {
    return this._membros.find(m => m.matricula === matricula)
  }


  // REALIZAR EMPRÉSTIMO ------------------------------------------------------------------
  public realizarEmprestimo (livro : Livro, membro : Membro): void {
    if(livro.emprestado) {
      console.log(`O livro ${livro} já está emprestado`)
      return
    } 
      const novoEmprestimo = new Emprestimo(livro, membro)
      this._emprestimos.push(novoEmprestimo)

      livro.emprestado = true
      
      // Atualiza o arquivo de livros + emprestimos
      GerenciadorArquivos.salvarDados('livros.json', this._livros)
      GerenciadorArquivos.salvarDados('emprestimos.json', this._emprestimos)
      console.log(`Realizado Empréstimo do livro "${livro.titulo}" para "${membro.nome}".`);

  }

  // REALIZAR DEVOLUÇÃO ------------------------------------------------------------------
  public realizarDevolucao(livro: Livro): void {

    if (!livro.emprestado) {
      console.log(`O livro ${livro.titulo} não está emprestado.`);
      return;
    }

    const emprestimoAtivo = this._emprestimos.find(
      emprestimo =>
        emprestimo.livro === livro &&
        emprestimo.dataDevolucao === null
    );

    if (emprestimoAtivo) {
      emprestimoAtivo.devolverLivro();
      
      // Precisamos salvar o array de empréstimos atualizado no arquivo JSON
      GerenciadorArquivos.salvarDados('emprestimos.json', this._emprestimos);
      
      console.log(`Data de devolução registrada no histórico.`);
    } else {
      // Caso raro: o livro está marcado como emprestado, mas o registro sumiu
      console.warn("Aviso: Registro histórico do empréstimo não encontrado.");
    }

    // Disponibilizar o livro
    livro.emprestado = false;

    // Atualiza o arquivo de livros (para marcar como disponível)
    GerenciadorArquivos.salvarDados('livros.json', this._livros);
    
    console.log(`Realizada devolução do livro "${livro.titulo}"`);
  }

  // REMOÇÕES ----------------------------------------------------------------------------
  public removerLivro(isbn: string): boolean {
    
    const livro = this.buscarLivroPorISBN(isbn);

    if (!livro) {
       console.log(`❌ Livro com ISBN ${isbn} não encontrado.`);
       return false;
    }

    // Não remove livro emprestado
    if (livro.emprestado) {
        console.log(`⚠️ O livro "${livro.titulo}" está emprestado e não pode ser removido.`);
        return false;
    }

    // Filtra a lista removendo o livro
    this._livros = this._livros.filter(l => l.isbn !== isbn);
    
    GerenciadorArquivos.salvarDados('livros.json', this._livros);
    
    console.log(`✅ Livro "${livro.titulo}" removido com sucesso.`);
    return true;
  }

  public removerMembro(matricula: string): boolean {
    const membro = this.buscarMembroPorMatricula(matricula);
    
    if (!membro) {
        console.log(`❌ Membro com matrícula ${matricula} não encontrado.`);
        return false;
    }
    
    this._membros = this._membros.filter(m => m.matricula !== matricula);
    
    GerenciadorArquivos.salvarDados('membros.json', this._membros);
    
    console.log(`✅ Membro "${membro.nome}" removido com sucesso.`);
    return true;
  }
 
  // ALTERAÇÕES --------------------------------------------------------------------------
  
  public atualizarLivro(isbn: string, novoTitulo: string, novoAutor: string, novoAno: number): void {
    const livro = this.buscarLivroPorISBN(isbn);

    if (!livro) {
      console.log(`❌ Livro com ISBN ${isbn} não encontrado.`);
      return;
    }

    // Atualiza os dados em memória
    livro.titulo = novoTitulo;
    livro.autor = novoAutor;
    livro.anoPublicacao = novoAno;

    // Salva a alteração no arquivo
    GerenciadorArquivos.salvarDados('livros.json', this._livros);
    
    console.log(`✅ Livro "${livro.titulo}" atualizado com sucesso!`);
  }

  public atualizarMembro(matricula: string, novoNome: string, novoEndereco: string, novoTelefone: string): void {
    const membro = this.buscarMembroPorMatricula(matricula);

    if (!membro) {
      console.log(`❌ Membro com matrícula ${matricula} não encontrado.`);
      return;
    }

    // Atualiza os dados em memória
    membro.nome = novoNome;
    membro.endereco = novoEndereco;
    membro.telefone = novoTelefone;

    // Salva a alteração no arquivo
    GerenciadorArquivos.salvarDados('membros.json', this._membros);
    
    console.log(`✅ Membro "${membro.nome}" atualizado com sucesso!`);
  }

  // HISTÓRIOCO DE EMPRÉSTIMOS -----------------------------------------------------------
  public listarHistoricoEmprestimos(): string {
    console.log("\n--- Histórico de Todos os Empréstimos ---");
    
    if (this._emprestimos.length === 0) {
      return " 🚫 Nenhum empréstimo registrado no histórico.";
    }

    return this._emprestimos.map((emp) => {
      // Formata a data de devolução ou escreve "Pendente"
      const dataDevolucaoStr = emp.dataDevolucao 
        ? emp.dataDevolucao.toLocaleDateString() 
        : "Pendente";

      return `
      Livro: ${emp.livro.titulo}
      Membro: ${emp.membro.nome}
      Data Empréstimo: ${emp.dataEmprestimo.toLocaleDateString()}
      Data Devolução: ${dataDevolucaoStr}
      -----------------------------------`;
    }).join("\n");
  }


}