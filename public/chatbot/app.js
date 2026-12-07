import {interpret,selectTasks,resolveTask,field,validatePatch,clean} from './interpreter.js';
const $ = id=>document.getElementById(id);
let tasks=[],shown=[],api,collectionRef,ready=false,busy=false,pending=null,draft=null;
const status = text=>{$('status').textContent=text;};
function say(text,who='bot') {
  const item=document.createElement('div');item.className=`bubble ${who}`;
  const label=document.createElement('strong');label.textContent=who==='bot'?'Campus Conversa':'Tú';
  const content=document.createElement('span');content.textContent=text;item.append(label,content);$('messages').append(item);item.scrollIntoView({block:'nearest'});
}
function render() {
  $('tasks').replaceChildren();shown=tasks.map(t=>t.id);
  $('total').textContent=String(tasks.length);$('empty').hidden=tasks.length>0;
  for(const task of tasks){const li=document.createElement('li');li.classList.toggle('done',task.done);const title=document.createElement('strong');title.textContent=task.title;const detail=document.createElement('small');detail.textContent=`${task.course} · ${task.done?'Completada':'Pendiente'}`;li.append(title,detail);$('tasks').append(li);}
}
function controls(){ $('message').disabled=!ready||busy;$('send').disabled=!ready||busy;$('confirm').disabled=busy;$('cancel').disabled=busy;$('confirm-actions').hidden=!pending; }
async function write(operation,success) {
  busy=true;controls();status('Guardando en Firestore…');
  try {await operation();say(success);status('Cambios guardados en Firestore.');}
  catch(error){console.error(error);say('No se pudo guardar el cambio. No lo daré por realizado. Revisa tu conexión y vuelve a intentarlo.');status('No se pudo guardar.');}
  finally{busy=false;controls();$('message').focus();}
}
async function create(data) {
  const title=field(data.title,120,'Título'),course=field(data.course,60,'Curso');draft=null;
  await write(()=>api.addDoc(collectionRef,{title,course,done:false,createdAt:api.serverTimestamp()}),`Guardé «${title}» en ${course}, como pendiente.`);
}
async function respond(message) {
  if(!ready||busy)return;
  say(message,'user');
  const intent=interpret(message);
  try{
    if(intent.type==='cancel'){pending=null;draft=null;controls();say('De acuerdo, cancelé la operación pendiente.');return;}
    if(pending){
      if(intent.type!=='confirm'){say('Tengo una eliminación pendiente. Responde «sí» para eliminar esa tarea o «cancelar» para conservarla.');return;}
      const selected=pending;pending=null;controls();
      // Se conserva el ID exacto: los cambios de orden no cambian el destinatario.
      if(!tasks.some(t=>t.id===selected.id)){say('La tarea ya no está disponible. No eliminé otro registro.');return;}
      await write(()=>api.deleteDoc(api.doc(collectionRef,selected.id)),`Eliminé «${selected.title}» de Firestore.`);return;
    }
    if(intent.type==='help'){say('Puedo consultar y administrar tareas en español. Por ejemplo:\n• Agrega una tarea Informe en Base de Datos\n• Muéstrame las tareas pendientes\n• ¿Cuántas tareas completadas tengo?\n• Muestra las tareas del curso Base de Datos\n• Completa la tarea 1\n• Marca la tarea 1 como pendiente\n• Cambia el nombre de la tarea 1 a Informe final\n• Cambia el curso de la tarea 1 a Programación\n• Elimina la tarea 1\n\nTambién puedes indicar el título en lugar del número. Si falta el curso o el título, te lo preguntaré.');return;}
    if(draft){
      // Una intención nueva interrumpe el formulario; ayuda no consume respuestas.
      if(intent.type==='unknown'||intent.type==='invalid'){
        if(!draft.title){draft.title=field(message,120,'Título');say('¿A qué curso pertenece?');return;}
        await create({...draft,course:message});return;
      }
      draft=null;
    }
    if(intent.type==='create'){
      if(!intent.title){draft={title:'',course:''};say('¿Cómo se llama la tarea?');return;}
      field(intent.title,120,'Título');
      if(!intent.course){draft={title:intent.title,course:''};say(`¿A qué curso pertenece «${intent.title}»?`);return;}
      await create(intent);return;
    }
    if(intent.type==='list'||intent.type==='count'){
      const found=selectTasks(tasks,intent);
      if(intent.type==='count'){say(`Encontré ${found.length} tarea${found.length===1?'':'s'}${intent.done===false?' pendiente'+(found.length===1?'':'s'):intent.done===true?' completada'+(found.length===1?'':'s'):''}${intent.course?' en '+intent.course:''}.`);return;}
      say(found.length?'Estas son las tareas que coinciden:\n'+found.map(t=>`${shown.indexOf(t.id)+1}. ${t.title} · ${t.course} · ${t.done?'completada':'pendiente'}`).join('\n'):'No encontré tareas con ese filtro.');return;
    }
    if(intent.type==='update'||intent.type==='delete'){
      const matches=resolveTask(tasks,intent.target,shown);
      if(!matches.length){say('No encontré esa tarea. Puedes consultar la lista y usar su número o título.');return;}
      if(matches.length>1){say('Hay varias tareas que coinciden. Usa el número de la lista para elegir una:\n'+matches.map(t=>`${shown.indexOf(t.id)+1}. ${t.title} · ${t.course}`).join('\n'));return;}
      const task=matches[0];
      if(intent.type==='delete'){pending={id:task.id,title:task.title};controls();say(`¿Confirmas que elimine «${task.title}» (${task.course})? Esta acción borra el registro. Responde «sí» o «cancelar».`);return;}
      const patch=validatePatch(intent.patch);
      await write(()=>api.updateDoc(api.doc(collectionRef,task.id),patch),`Actualicé «${task.title}»: ${'done' in patch?(patch.done?'completada':'pendiente'):'title' in patch?'nuevo título: '+patch.title:'nuevo curso: '+patch.course}.`);return;
    }
    if(intent.type==='confirm'){say('No hay ninguna eliminación pendiente de confirmar.');return;}
    say('No entendí esa petición. Trabajo con tareas y cursos: prueba «muéstrame las tareas pendientes», «agrega una tarea Informe en Base de Datos» o escribe «ayuda».');
  }catch(error){say(error.message);}
}
$('chat-form').addEventListener('submit',e=>{e.preventDefault();const message=$('message').value.trim();if(!message)return;$('message').value='';respond(message);});
$('message').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('chat-form').requestSubmit();}});
$('confirm').addEventListener('click',()=>respond('Sí'));
$('cancel').addEventListener('click',()=>respond('Cancelar'));
for(const button of document.querySelectorAll('.example'))button.addEventListener('click',()=>{$('message').value=button.dataset.message;$('message').focus();});
async function start(){
  say('Hola. Soy Campus Conversa. Puedo consultar, crear, editar y eliminar tus tareas en Firestore. Escribe una frase o selecciona un ejemplo para empezar.');
  try{
    const response=await fetch('../firebase-config.json');if(!response.ok)throw new Error('Configuración no disponible.');
    const config=await response.json();
    const [appModule,authModule,firestore]=await Promise.all([import('https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js')]);
    api=firestore;const app=appModule.initializeApp(config,'campus-conversa');const auth=authModule.getAuth(app);const db=api.getFirestore(app);
    await authModule.setPersistence(auth,authModule.browserLocalPersistence);await auth.authStateReady();
    const user=auth.currentUser||(await authModule.signInAnonymously(auth)).user;
    collectionRef=api.collection(db,'users',user.uid,'tasks');
    api.onSnapshot(api.query(collectionRef,api.orderBy('createdAt','asc')),snapshot=>{tasks=snapshot.docs.map(d=>({...d.data(),id:d.id}));ready=true;render();controls();if(!busy)status('Conectado con tu espacio en Firestore.');},error=>{console.error(error);ready=false;controls();status('No se pudieron leer tus tareas. Revisa la conexión.');});
  }catch(error){console.error(error);status('No se pudo conectar con Firestore. Recarga la página para reintentar.');say('La base de datos no está conectada. No puedo consultar ni guardar tareas hasta recuperar la conexión.');}
}
start();
