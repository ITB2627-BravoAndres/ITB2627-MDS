document.getElementById('bg-yellow').addEventListener('click', () => applyHighlight('#ffeb3b'));
document.getElementById('bg-green').addEventListener('click', () => applyHighlight('#a8f0a5'));
document.getElementById('bg-clear').addEventListener('click', () => applyHighlight('clear'));

function applyHighlight(colorOption) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0] || !tabs[0].id) return;

    // Verificar que no estemos en una página restringida de Chrome
    if (tabs[0].url && (tabs[0].url.startsWith('chrome://') || tabs[0].url.startsWith('edge://'))) {
      alert('Las extensiones no pueden ejecutarse en páginas del sistema (chrome://). Prueba en una web normal como Wikipedia.');
      return;
    }

    chrome.scripting.executeScript({
      target: { tabId: tabs[0].id },
      func: (mode) => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return;

        if (mode === 'clear') {
          // LÓGICA PARA LIMPIAR / NETEJAR
          const range = selection.getRangeAt(0);
          const ancestor = range.commonAncestorContainer;
          const parent = ancestor.nodeType === 3 ? ancestor.parentNode : ancestor;

          // Buscar todos los elementos resaltados en el área seleccionada
          let elementsToClear = [];
          if (parent.classList && parent.classList.contains('itb-highlight')) {
            elementsToClear.push(parent);
          } else if (parent.querySelectorAll) {
            elementsToClear = Array.from(parent.querySelectorAll('.itb-highlight'));
          }

          // Desenvolver el texto quitando la etiqueta span
          elementsToClear.forEach(el => {
            const parentNode = el.parentNode;
            while (el.firstChild) {
              parentNode.insertBefore(el.firstChild, el);
            }
            parentNode.removeChild(el);
          });
        } else {
          // LÓGICA PARA PINTAR (GROC / VERD)
          if (selection.isCollapsed) return;
          const range = selection.getRangeAt(0);

          const span = document.createElement('span');
          span.className = 'itb-highlight';
          span.style.backgroundColor = mode;
          span.style.color = '#000';
          span.style.borderRadius = '2px';
          span.style.padding = '0 2px';

          try {
            range.surroundContents(span);
          } catch (e) {
            // Si la selección abarca múltiples bloques HTML
            const contents = range.extractContents();
            span.appendChild(contents);
            range.insertNode(span);
          }
        }

        selection.removeAllRanges();
      },
      args: [colorOption]
    });
  });
}
