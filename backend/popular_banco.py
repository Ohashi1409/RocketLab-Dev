import pandas as pd
import sqlite3
import os

def popular_banco():
    conexao = sqlite3.connect('database.db')
    
    arquivos_csv = {
        'consumidores': 'dados/dim_consumidores.csv',
        'produtos': 'dados/dim_produtos.csv',
        'vendedores': 'dados/dim_vendedores.csv',
        'pedidos': 'dados/fat_pedidos.csv',
        'itens_pedidos': 'dados/fat_itens_pedidos.csv',
        'avaliacoes_pedidos': 'dados/fat_avaliacoes_pedidos.csv'
    }

    try:
        # 3. Percorre cada tabela e seu respectivo arquivo
        for tabela, caminho_arquivo in arquivos_csv.items():
            if os.path.exists(caminho_arquivo):
                print(f"Lendo {caminho_arquivo}...")
                
                df = pd.read_csv(caminho_arquivo, encoding='utf-8') 
                
                if tabela == 'produtos':
                    df['categoria_produto'] = df['categoria_produto'].fillna('Sem Categoria')

                if tabela == 'avaliacoes_pedidos':
                    df = df.drop_duplicates(subset=['id_avaliacao'])
                    
                df.to_sql(tabela, conexao, if_exists='append', index=False)
                
                print(f"✅ Sucesso! Tabela '{tabela}' populada com {len(df)} linhas.")
            else:
                print(f"⚠️ Aviso: O arquivo '{caminho_arquivo}' não foi encontrado. Pulando...")
                
        print("\n🎉 Todos os dados foram inseridos com sucesso!")

    except Exception as e:
        print(f"\n❌ Ocorreu um erro durante a ingestão: {e}")
        print("DICA: Verifique se os nomes das colunas nos CSVs são idênticos aos do banco de dados.")
    
    finally:
        conexao.close()

if __name__ == '__main__':
    popular_banco()