import { useEffect, useState } from "react";
import { supabaseConfigurado } from "../../lib/supabaseClient";
import {
  TIPOS_ENTRADA_MANUAL,
  criarEstadoInicialEmpresa,
  criarEstadoInicialTipoEvento,
  criarEstadoInicialRelatorioEvento,
  criarParticipanteVazio,
} from "../../data/entradaManual";
import {
  validarEmpresaManual,
  montarPayloadEmpresa,
  validarTipoEventoManual,
  montarPayloadTipoEvento,
  validarRelatorioEventoManual,
  montarPayloadRelatorioEvento,
} from "../../utils/entradaManual";
import {
  listarEmpresasComCnpj,
  listarTiposEvento,
  cadastrarEmpresaManual,
  cadastrarTipoEventoManual,
  cadastrarRelatorioEventoManual,
} from "../../services/entradaManualService";
import { FormularioEmpresa } from "./FormularioEmpresa";
import { FormularioTipoEvento } from "./FormularioTipoEvento";
import { FormularioRelatorioEvento } from "./FormularioRelatorioEvento";

export function EntradaManual({ onEmpresaCriada }) {
  const [tipoFormulario, setTipoFormulario] = useState("empresa");
  const [formEmpresa, setFormEmpresa] = useState(criarEstadoInicialEmpresa);
  const [formTipoEvento, setFormTipoEvento] = useState(
    criarEstadoInicialTipoEvento
  );
  const [formRelatorio, setFormRelatorio] = useState(
    criarEstadoInicialRelatorioEvento
  );

  const [empresasCnpj, setEmpresasCnpj] = useState([]);
  const [tiposEvento, setTiposEvento] = useState([]);
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState([]);
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    let ativo = true;

    Promise.all([
      listarEmpresasComCnpj().catch(() => []),
      listarTiposEvento().catch(() => []),
    ]).then(([listaEmp, listaTipos]) => {
      if (!ativo) return;
      setEmpresasCnpj(listaEmp);
      setTiposEvento(listaTipos);
    });

    return () => {
      ativo = false;
    };
  }, []);

  function trocarTipo(novoTipo) {
    setTipoFormulario(novoTipo);
    setErros([]);
    setSucesso("");
  }

  function atualizarEmpresa(campo, valor) {
    setFormEmpresa((atual) => ({ ...atual, [campo]: valor }));
  }

  function atualizarTipoEvento(campo, valor) {
    setFormTipoEvento((atual) => ({ ...atual, [campo]: valor }));
  }

  function atualizarRelatorio(campo, valor) {
    setFormRelatorio((atual) => {
      const proximo = { ...atual, [campo]: valor };
      if (campo === "idEvento") {
        const tipo = tiposEvento.find((t) => String(t.id_evento) === String(valor));
        if (tipo?.formato) {
          proximo.formato = tipo.formato;
        }
      }
      return proximo;
    });
  }

  function atualizarParticipante(indice, campo, valor) {
    setFormRelatorio((atual) => ({
      ...atual,
      participantes: atual.participantes.map((p, i) =>
        i === indice ? { ...p, [campo]: valor } : p
      ),
    }));
  }

  function adicionarParticipante() {
    setFormRelatorio((atual) => ({
      ...atual,
      participantes: [...atual.participantes, criarParticipanteVazio()],
    }));
  }

  function removerParticipante(indice) {
    setFormRelatorio((atual) => ({
      ...atual,
      participantes: atual.participantes.filter((_, i) => i !== indice),
    }));
  }

  async function salvarEmpresa(e) {
    e.preventDefault();
    setErros([]);
    setSucesso("");

    const validacao = validarEmpresaManual(formEmpresa);
    if (!validacao.valido) {
      setErros(validacao.erros);
      return;
    }

    setSalvando(true);
    try {
      const payload = montarPayloadEmpresa(formEmpresa);
      const criada = await cadastrarEmpresaManual(payload);
      setEmpresasCnpj((atual) =>
        [...atual, criada].sort((a, b) =>
          (a.nome_empresa || "").localeCompare(b.nome_empresa || "")
        )
      );
      if (onEmpresaCriada) {
        onEmpresaCriada({ id: criada.id_empresa, nome: criada.nome_empresa });
      }
      setFormEmpresa(criarEstadoInicialEmpresa());
      setSucesso(`Empresa "${criada.nome_empresa}" cadastrada com sucesso!`);
    } catch (err) {
      setErros([err.message]);
    } finally {
      setSalvando(false);
    }
  }

  async function salvarTipoEvento(e) {
    e.preventDefault();
    setErros([]);
    setSucesso("");

    const validacao = validarTipoEventoManual(formTipoEvento);
    if (!validacao.valido) {
      setErros(validacao.erros);
      return;
    }

    setSalvando(true);
    try {
      const payload = montarPayloadTipoEvento(formTipoEvento);
      const criado = await cadastrarTipoEventoManual(payload);
      setTiposEvento((atual) =>
        [...atual, { ...payload, ...criado }].sort((a, b) =>
          (a.nome || "").localeCompare(b.nome || "")
        )
      );
      setFormTipoEvento(criarEstadoInicialTipoEvento());
      setSucesso(`Tipo de evento "${criado.nome}" cadastrado com sucesso!`);
    } catch (err) {
      setErros([err.message]);
    } finally {
      setSalvando(false);
    }
  }

  async function salvarRelatorio(e) {
    e.preventDefault();
    setErros([]);
    setSucesso("");

    const validacao = validarRelatorioEventoManual(formRelatorio, empresasCnpj);
    if (!validacao.valido) {
      setErros(validacao.erros);
      return;
    }

    setSalvando(true);
    try {
      const { relatorio, participantes } = montarPayloadRelatorioEvento(
        formRelatorio,
        tiposEvento,
        empresasCnpj
      );
      const resultado = await cadastrarRelatorioEventoManual(
        relatorio,
        participantes
      );
      setFormRelatorio(criarEstadoInicialRelatorioEvento());
      setSucesso(
        `Relatório "${resultado.relatorio.nome}" salvo com ${resultado.totalParticipantes} participante(s)!`
      );
    } catch (err) {
      setErros([err.message]);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="entrada-manual">
      {!supabaseConfigurado && (
        <div className="aviso-automatico">
          Modo de teste local ativo (sem chaves do Supabase no <code>.env.local</code>): os cadastros estão sendo salvos apenas no navegador.
        </div>
      )}

      <div className="seletor-entrada-manual">
        <label>
          O que você deseja cadastrar manualmente?
          <select
            value={tipoFormulario}
            onChange={(e) => trocarTipo(e.target.value)}
            disabled={salvando}
          >
            {TIPOS_ENTRADA_MANUAL.map((tipo) => (
              <option key={tipo.id} value={tipo.id}>
                {tipo.rotulo}
              </option>
            ))}
          </select>
        </label>
      </div>

      {sucesso && <div className="mensagem-sucesso-manual">{sucesso}</div>}

      {erros.length > 0 && (
        <ul className="erros-upload erros-manual">
          {erros.map((erro, i) => (
            <li key={`${i}-${erro}`}>{erro}</li>
          ))}
        </ul>
      )}

      {tipoFormulario === "empresa" && (
        <FormularioEmpresa
          valores={formEmpresa}
          onChange={atualizarEmpresa}
          onSubmit={salvarEmpresa}
          salvando={salvando}
        />
      )}

      {tipoFormulario === "tipo_evento" && (
        <FormularioTipoEvento
          valores={formTipoEvento}
          onChange={atualizarTipoEvento}
          onSubmit={salvarTipoEvento}
          salvando={salvando}
        />
      )}

      {tipoFormulario === "relatorio_evento" && (
        <FormularioRelatorioEvento
          valores={formRelatorio}
          tiposEvento={tiposEvento}
          empresas={empresasCnpj}
          onChangeCampo={atualizarRelatorio}
          onChangeParticipante={atualizarParticipante}
          onAdicionarParticipante={adicionarParticipante}
          onRemoverParticipante={removerParticipante}
          onSubmit={salvarRelatorio}
          salvando={salvando}
        />
      )}
    </div>
  );
}
