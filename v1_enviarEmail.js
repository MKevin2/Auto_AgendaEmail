function enviarAgendaDoDiaPorEmail() {
    const hoje = new Date();
  
    const agenda = CalendarApp.getDefaultCalendar();
  
    const todosEventos = agenda.getEventsForDay(hoje);
  
    const eventosComHorario = todosEventos.filter(evento => !evento.isAllDayEvent());
  
    const meuEmail = Session.getActiveUser().getEmail();
  
    let dataFormatada = Utilities.formatDate(hoje, Session.getScriptTimeZone(), "dd/MM/yyyy");
    let assunto = `Seus Compromissos de Hoje (${dataFormatada})`;
  
    if (eventosComHorario.length === 0) {
        let corpoHtmlVazio = `
        <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
            <h2 style="color: #1a73e8; margin-top: 0;">Sua Agenda de Hoje</h2>
            <p style="font-size: 16px;">Você não tem nenhum compromisso com horário marcado para hoje (<strong>${dataFormatada}</strong>).</p>
            <p style="font-size: 18px; color: #0f9d58;"><strong>Sem reuniões agendadas! </strong></p>
        </div>
        `;
        GmailApp.sendEmail(meuEmail, "Agenda de Hoje: Sem reuniões!", "", { htmlBody: corpoHtmlVazio });
        return;
    }

    let corpoHtml = `
        <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
        <h2 style="color: #1a73e8; margin-top: 0; border-bottom: 2px solid #1a73e8; padding-bottom: 10px;">Sua Agenda de Hoje</h2>
        <p style="font-size: 16px;">Aqui estão os seus compromissos agendados para o dia <strong>${dataFormatada}</strong>:</p>
        <div style="margin-top: 20px;">
    `;

    eventosComHorario.forEach(evento => {
        let titulo = evento.getTitle();
    
        let horaInicio = Utilities.formatDate(evento.getStartTime(), Session.getScriptTimeZone(), "HH:mm");
        let horaFim = Utilities.formatDate(evento.getEndTime(), Session.getScriptTimeZone(), "HH:mm");
        let textoHorario = `${horaInicio} às ${horaFim}`;
    
        corpoHtml += `
            <div style="margin-bottom: 12px; padding: 12px; background-color: #f8f9fa; border-left: 4px solid #1a73e8; border-radius: 4px;">
                <span style="color: #1a73e8; font-weight: bold; font-size: 14px;">[${textoHorario}]</span><br>
                <span style="font-size: 16px; font-weight: 500; color: #202124;">${titulo}</span>
            </div>
            `;
    });
  
    corpoHtml += `
        </div>
            <p style="font-size: 12px; color: #70757a; margin-top: 30px; text-align: center; border-top: 1px solid #e0e0e0; padding-top: 10px;">
                Este é um e-mail automático gerado pelo seu Google Apps Script.
            </p>
        </div>
    `;
  
  GmailApp.sendEmail(meuEmail, assunto, "", { htmlBody: corpoHtml });
}