import React, { useRef } from 'react';
import { Printer, Download, Clock, User, CreditCard } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const TicketTemplate = ({
  orderData,
  customer,
  table,
  paymentMethod,
  paymentDetails,
  showPrintButton
}) => {
  const ticketRef = useRef(null);

  // Información del restaurante
  const restaurantInfo = {
    name: "RESTAURANTE DELICIOSO",
    ruc: "RUC: 80012345-7",
    address: "Calle Mariscal Estigarribia, General Artigas",
    phone: "Tel: (021) 123-456",
    slogan: "¡Gracias por su visita!"
  };

  const n = (value) => Number(value) || 0;

  // Totales
  const subtotal = n(orderData?.total);
  const iva = subtotal * 0.10;
  const total = subtotal;
  const received = n(paymentDetails?.amountPaid) || total;
  const change = received - total;


  // Fecha y hora
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-PY', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' });

  // Número de ticket
  const ticketNumber = `T${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}${Math.floor(1000 + Math.random() * 9000)}`;

  const clientName = customer ? `${customer.nombre} ${customer.apellido}` : "CONSUMIDOR FINAL";
  const clientDoc = customer ? (customer.ruc ? `RUC: ${customer.ruc}` : `CI: ${customer.documento}`) : "Anónimo";

  // IMPRESIÓN
  const handlePrint = () => {
    if (!ticketRef.current) return;

    const printContent = ticketRef.current.cloneNode(true);
    const printWindow = window.open('', '_blank');

    // Copiar estilos
    const styles = [...document.querySelectorAll('style, link[rel="stylesheet"]')].map(s => s.outerHTML).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ticket POS</title>
          ${styles}
          <style>
            @page { margin: 0; size: 80mm auto; }
            body { font-family: monospace; font-size: 12px; margin: 0; padding: 10px; width: 80mm; }
            .no-print { display: none !important; }
          </style>
        </head>
        <body>
          ${printContent.outerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  // DESCARGAR PDF
  const handleDownloadPDF = async () => {
    if (!ticketRef.current) return;

    const canvas = await html2canvas(ticketRef.current, { scale: 2, backgroundColor: '#ffffff' });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [80, (canvas.height * 80) / canvas.width] // ancho fijo 80mm, alto proporcional
    });

    pdf.addImage(imgData, 'PNG', 0, 0, 80, (canvas.height * 80) / canvas.width);
    pdf.save(`ticket-${ticketNumber}.pdf`);
  };

  return (
    <div className="bg-white rounded-lg p-4 max-w-xs mx-auto">
      {showPrintButton && (
        <div className="flex justify-center gap-3 mb-4 print:hidden">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-black text-white rounded-lg flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Imprimir Ticket
          </button>
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Descargar PDF
          </button>
        </div>
      )}

      {/* Ticket */}
      <div ref={ticketRef} className="bg-white p-4 font-mono text-sm max-w-xs mx-auto">
        <div className="text-center mb-2">
          <div className="text-xl font-bold uppercase tracking-wider">{restaurantInfo.name}</div>
          <div className="text-xs">{restaurantInfo.address}</div>
          <div className="text-xs">{restaurantInfo.phone}</div>
          <div className="text-xs">{restaurantInfo.ruc}</div>
        </div>

        <div className="border-t-2 border-black my-2"></div>

        <div className="text-center mb-3">
          <div className="text-lg font-bold">TICKET DE VENTA</div>
          <div className="text-sm">No. {ticketNumber}</div>
        </div>

        <div className="flex justify-between text-xs mb-3">
          <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {timeStr}</div>
          <div>{dateStr}</div>
        </div>

        <div className="mb-3">
          <div className="flex items-center gap-1 text-xs"><User className="w-3 h-3" /> <span className="font-bold">CLIENTE:</span></div>
          <div className="text-xs">{clientName}</div>
          {clientDoc && <div className="text-xs">{clientDoc}</div>}
          {table && <div className="text-xs"><span className="font-bold">MESA:</span> {table.numero}</div>}
        </div>

        <div className="border-t border-dashed border-gray-400 my-2"></div>

        <div className="mb-3">
          <div className="font-bold text-sm mb-1">PRODUCTOS</div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b">
                <th className="text-left py-1">Cant</th>
                <th className="text-left">Descripción</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orderData?.items?.map((item, i) => (
                <tr key={i} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                  <td className="py-1">{item.cantidad}</td>
                  <td className="py-1 truncate max-w-[120px]">{item.nombre}</td>
                  <td className="text-right py-1">
                    ₲{(n(item.precio_unitario) * n(item.cantidad)).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-dashed border-gray-400 my-2"></div>

        <div className="space-y-1 text-xs mb-3">
          <div className="flex justify-between"><span>Subtotal:</span><span>₲{subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span>IVA (10%):</span><span>₲{iva.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold border-t pt-1"><span>TOTAL:</span><span>₲{total.toFixed(2)}</span></div>
        </div>

        <div className="mb-3">
          <div className="flex items-center gap-1 text-xs mb-1"><CreditCard className="w-3 h-3" /> <span className="font-bold">PAGO:</span></div>
          <div className="text-xs">
            <div className="flex justify-between"><span>Método:</span><span className="uppercase">{paymentMethod}</span></div>
            {paymentMethod === 'efectivo' && (
              <>
                <div className="flex justify-between"><span>Recibido:</span><span>₲{received.toFixed(2)}</span></div>
                <div className="flex justify-between font-bold"><span>Vuelto:</span><span>₲{change.toFixed(2)}</span></div>
              </>
            )}
            <div className="flex justify-between"><span>Estado:</span><span className="font-bold">PAGADO</span></div>
          </div>
        </div>

        <div className="border-t-2 border-black my-2"></div>

        <div className="text-center text-xs space-y-1">
          <div>¡Gracias por su compra!</div>
          <div>Conserve este ticket</div>
          <div>{restaurantInfo.slogan}</div>
        </div>
      </div>
    </div>
  );
};

export default TicketTemplate;