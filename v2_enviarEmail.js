function enviarAgendaDoDia() {

    const hoje = new Date();

    const agenda = CalendarApp.getDefaultCalendar();

    const todosEventos = agenda.getEventsForDay(hoje);

    const eventosComHorario = todosEventos
        .filter(evento => !evento.isAllDayEvent())
        .sort((a, b) => a.getStartTime() - b.getStartTime());

    const meuEmail = Session.getActiveUser().getEmail();

    const timeZone = Session.getScriptTimeZone();

    const dataFormatada = Utilities.formatDate(
        hoje,
        timeZone,
        "dd/MM/yyyy"
    );

    const assunto = `Sua Agenda de Hoje (${dataFormatada})`;

    if (eventosComHorario.length === 0) {

        const corpoHtmlVazio = `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: auto; background: #ffffff; border-radius: 12px; border: 1px solid #e5e7eb; overflow: hidden;">

            <div style="background: linear-gradient(135deg, #4285F4, #1a73e8); padding: 24px; color: white;">
            <h1 style="margin:0;">Agenda Livre</h1>
            <p style="margin-top:8px;">Nenhum compromisso encontrado para hoje.</p>
            </div>

            <div style="padding: 24px;">
            <p style="font-size:16px; color:#374151;">
                Você não possui reuniões agendadas para
                <strong>${dataFormatada}</strong>.
            </p>

            <div style="margin-top:20px; padding:16px; background:#ecfdf5; border-left:4px solid #10b981; border-radius:8px;">
                <strong style="color:#065f46;">✅ Dia livre para foco profundo.</strong>
            </div>
            </div>

        </div>
        `;

        GmailApp.sendEmail(
        meuEmail,
        "Agenda Livre Hoje",
        "",
        {
            htmlBody: corpoHtmlVazio
        }
        );

        return;
    }

    let corpoHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 700px; margin:auto; background:#ffffff; border-radius:12px; border:1px solid #e5e7eb; overflow:hidden;">

        <div style="background: linear-gradient(135deg, #4285F4, #1a73e8); padding: 28px; color: white;">
            <h1 style="margin:0;">Sua Agenda do Dia</h1>
            <p style="margin-top:8px; font-size:16px;">
                Compromissos de ${dataFormatada}
            </p>
        </div>

        <div style="padding: 24px;">
    `;

    eventosComHorario.forEach(evento => {

    const titulo = evento.getTitle();

    const horaInicio = Utilities.formatDate(
      evento.getStartTime(),
      timeZone,
      "HH:mm"
    );

    const horaFim = Utilities.formatDate(
      evento.getEndTime(),
      timeZone,
      "HH:mm"
    );

    const descricao = evento.getDescription() || "Sem descrição.";

    const local = evento.getLocation() || "Não informado";

    let meetLink = "";

    try {
      const conference = evento.getConferenceData();

      if (conference) {

        const entryPoints = conference.getEntryPoints();

        if (entryPoints && entryPoints.length > 0) {

          const videoEntry = entryPoints.find(
            entry => entry.getEntryPointType() === "video"
          );

          if (videoEntry) {
            meetLink = videoEntry.getUri();
          }
        }
      }

    } catch (e) {
        Logger.log("Evento sem Meet.");
    }

    corpoHtml += `
    <div style="
        border:1px solid #e5e7eb;
        border-radius:12px;
        padding:20px;
        margin-bottom:18px;
        background:#f9fafb;
    ">

        <div style="margin-bottom:12px;">
          <span style="
            background:#dbeafe;
            color:#1d4ed8;
            padding:6px 10px;
            border-radius:999px;
            font-size:13px;
            font-weight:bold;
          ">
            ⏰ ${horaInicio} às ${horaFim}
          </span>
        </div>

        <h2 style="
            margin:0 0 12px 0;
            color:#111827;
            font-size:22px;
        ">
            ${titulo}
        </h2>

        <p style="margin:8px 0; color:#374151;">
            📍 <strong>Local:</strong> ${local}
        </p>

        <p style="
            margin:12px 0;
            color:#4b5563;
            line-height:1.5;
        ">
            📝 ${descricao}
        </p>
    `;

    if (meetLink) {

      corpoHtml += `
        <div style="margin-top:18px;">
          <a href="${meetLink}"
                target="_blank"
                style="
                background:#1a73e8;
                color:white;
                padding:12px 18px;
                border-radius:8px;
                text-decoration:none;
                font-weight:bold;
                display:inline-block;
             ">
                🎥 Entrar no Google Meet
          </a>
        </div>
      `;
    }

    corpoHtml += `
      </div>
    `;
  });

  corpoHtml += `
      </div>

      <div style="
        background:#f3f4f6;
        padding:18px;
        text-align:center;
        font-size:12px;
        color:#6b7280;
      ">
        Este email foi gerado automaticamente via Google Apps Script.
      </div>

    </div>
  `;

  GmailApp.sendEmail(
    meuEmail,
    assunto,
    "",
    {
      htmlBody: corpoHtml
    }
  );
}
