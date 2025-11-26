export class Livro {
  
  // Encapsulamento
  private _titulo : string = "";
  private _autor : string = "";
  private _isbn : string = "";
  private _anoPublicacao : number = 0;
  private _emprestado : boolean  = false;

  constructor(titulo: string, autor: string, isbn: string, anoPublicacao: number) {
    this._titulo = titulo;
    this._autor = autor;
    this._isbn = isbn;
    this._anoPublicacao = anoPublicacao;
    this._emprestado = false
  }

  // Get - para busca de informações
  public get titulo(): string{
    return this._titulo
  }

  public get autor(): string{
    return this._autor
  }
  public get isbn(): string{
    return this._isbn
  }
  public get anoPublicacao(): number{
    return this._anoPublicacao
  }
  public get emprestado(): boolean {
    return this._emprestado
  }

  // Setter - atualizar emprestimo / devolução
  public set emprestado(status : boolean) {
    this._emprestado = status
  } 

  // Setters - Para a edição dos dados
  public set titulo(novoTitulo: string) {
    this._titulo = novoTitulo;
  }

  public set autor(novoAutor: string) {
    this._autor = novoAutor;
  }

  public set anoPublicacao(novoAno: number) {
    this._anoPublicacao = novoAno;
  }

  // Polimorfismo 
  public exibirDados(): string{

    const status = this._emprestado ? "Sim" : "Não"
    
    return `Título: ${this._titulo}
  Autor: ${this._autor} 
  ISBN: ${this._isbn} 
  Ano de Publicação: ${this._anoPublicacao}
  Emprestado? ${status}\n`
  } 
}