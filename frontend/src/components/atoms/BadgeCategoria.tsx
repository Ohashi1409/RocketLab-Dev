interface BadgeCategoriaProps {
  categoria: string;
}

export function BadgeCategoria({ categoria }: BadgeCategoriaProps) {
  const nomeFormatado = categoria 
    ? categoria.split('_').map(palavra => palavra.charAt(0).toUpperCase() + palavra.slice(1)).join(' ')
    : 'Sem Categoria';

  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
      {nomeFormatado}
    </span>
  );
}