'use strict'

function projectHere() { return projects.find(project => project.id === journey.project) }
function projectCount(project) { return journey.steps[project.id] || 0 }
function projectStep(project) { return project.steps[Math.min(projectCount(project), project.steps.length - 1)] }
function projectDone(project) { return projectCount(project) === project.steps.length }
function projectGoal(project) {
  const count = projectCount(project)
  return projectDone(project) ? 'Project complete. Keep experimenting here or remix your code in the playground.'
    : 'Step ' + (count + 1) + ' of ' + project.steps.length + ' · ' + prose(projectStep(project)[0])
}

function renderProject() {
  const project = projectHere()
  showBrief({
    scene: project.scene, title: project.title, list: 'All projects',
    status: projectCount(project) + ' of ' + project.steps.length + ' done',
    speech: project.description + ' Run your code to see what you made.',
    goal: `<p id="projectGoal">${projectGoal(project)}</p><div id="preview"></div>`,
    help: button('project-guide','Step guide','book','link') +
      button('remix','Remix in playground','copy','link')
  })
  mountEditor({
    id: project.id, file: project.id + '.ts', initial: project.starter,
    controls: button('project-hint','Hint','hint','glass') + button('run-project','Run project','play','primary'),
    run: () => runStudio(true), onEdit: previewChanged
  })
  drawFrames([[project.id, ...project.example]],'Example')
  if (projectDone(project)) showNextProject()
}
function previewChanged(_, initial) {
  if (initial) return
  const label = byId('previewLabel')
  if (label && label.textContent !== 'Example') label.textContent = 'Last run'
}
function showProjects() {
  showDialog('Build a project', `<div class="summary"><span>Choose a project to make with TypeScript.</span>
    <strong>${projects.filter(projectDone).length} of ${projects.length}</strong></div>` +
    projects.map((project,i) => `<button data-action="project" data-id="${project.id}" class="row projectRow ${project === projectHere() ? 'here' : ''}">
      ${stamp(i*2)}<span>${project.title}<small>${project.description}</small></span>
      <span class="count">${projectCount(project)}/${project.steps.length}</span>${icon(projectDone(project) ? 'check' : 'next')}</button>`).join(''))
}
function signature(project) {
  return `<div class="editor"><div class="code">${paintCode(project.signature)}</div></div>`
}
function showProjectGuide() {
  const project = projectHere()
  const count = projectCount(project)
  showDialog(project.title, `<p>${project.description}</p>${signature(project)}
    <ol class="steps">${project.steps.map(([goal],i) =>
      `<li class="${i === count ? 'here' : ''}"><strong>${i < count ? 'Completed' : i === count ? 'Current step' : 'Step ' + (i+1)}</strong>
        <p>${prose(goal)}</p></li>`).join('')}</ol>
    <div class="actions backupActions">${button('close','Back to code','back','link')}${button('project-hint','Hint','hint','glass')}</div>`)
}
function showProjectHint() {
  const project = projectHere()
  const [goal, hint] = projectStep(project)
  showDialog(project.title, `<p>${prose(goal)}</p>${signature(project)}<p>${prose(hint)}</p>
    <div class="actions backupActions">${button('close','Try it','back','link')}${button('project-example','See example','code','glass')}</div>`)
}
function showNextProject() {
  byId('help').insertAdjacentHTML('beforeend',button('next-project','Next project','arrow','link'))
}
function completeStep(project) {
  journey.steps[project.id] = projectCount(project) + 1
  const finished = projectDone(project)
  byId('location').lastElementChild.textContent = projectCount(project) + ' of ' + project.steps.length + ' done'
  byId('projectGoal').innerHTML = projectGoal(project)
  byId('speech').textContent = finished ? 'You made it. Take a copy to the playground to put your own spin on it.'
    : 'That worked. Keep the code and build on it for the next step.'
  if (finished) showNextProject()
  save()
  celebrate(true)
  workMessage(finished ? 'Project complete' : 'Step ' + projectCount(project) + ' complete. Try the next step.', true)
}
function checkProject(project, frames, source) {
  const own = frames.filter(frame => frame[0] === project.id)
  const stack = own.map(frame => frame.slice(1))
  const stage = projectCount(project)
  const play = project.id === 'maze' && stage === project.steps.length - 1
  const matches = stack.map(args => projectStep(project)[3](args, stack))
  if (!own.length) {
    workMessage('Call ' + project.id + ' to draw the project. Open the step guide for the arguments.')
    return
  }
  let onFinish
  if (projectDone(project)) workMessage('Your project ran successfully.', true)
  else if (!matches.includes(true)) workMessage('Your picture is ready. Check the step above it for what to change next.')
  else if (play) {
    workMessage('The course is ready. Deliver the letter to finish the project.', true)
    onFinish = frame => {
      if (projectDone(project)) return
      if (byId('source').value !== source) return workMessage('Run your edited map before playing it.')
      if (!matches[own.indexOf(frame)]) return workMessage('Finish a map that meets the size and wall requirements.')
      completeStep(project)
    }
  } else completeStep(project)
  drawFrames(own, 'Your work', onFinish)
}

const firstProgram = `const nameTag = "Kit";
console.log("Hello, " + nameTag);
postcard(nameTag, "Meet me under the stars.", "night", 14);`
function renderPlayground() {
  if (!journey.programs.length) journey.programs.push({name:'First postcard', code:firstProgram})
  const program = journey.programs[journey.program]
  showBrief({
    scene: 'rail', title: program.name, list: 'My programs',
    status: journey.programs.length === 1 ? '1 program' : journey.programs.length + ' programs',
    speech: 'Make something of your own. Try a loop, print a result or draw a whole stack of pictures.',
    goal: `<p>Use <code>console.log()</code> for text, or try a drawing function from the guide.</p>
      <div id="preview"></div>`,
    help: button('studio-guide','Drawing guide','book','link') + button('new-program','New program','plus','link')
  })
  mountEditor({
    file: 'playground.ts', initial: '', extra: smallButton('download-code','Download TypeScript','download'),
    controls: button('program-options','Manage','edit','glass') + button('run-program','Run code','play','primary'),
    run: () => runStudio(false), onEdit: previewChanged
  })
}

async function runStudio(guided) {
  const source = byId('source').value
  const result = await runCode(studioTask(), guided ? 'run-project' : 'run-program')
  if (!result) return
  const {frames, prints} = result.output || {}
  if (!Array.isArray(frames) || !Array.isArray(prints) || frames.length > 32 ||
    !prints.every(value => typeof value === 'string')) return workMessage('Check the values passed to the drawing functions.')
  for (const frame of frames) {
    const error = frameError(frame)
    if (error) return workMessage(error)
  }
  if (guided) checkProject(projectHere(), frames, source)
  else {
    stopFrames()
    byId('preview').replaceChildren()
    if (frames.length) drawFrames(frames,'Output')
    const message = frames.length || prints.length ? 'Program finished' : 'Program finished. Try console.log(value) to see a result.'
    workMessage(message, true)
  }
  if (prints.length) {
    const consoleOutput = document.createElement('pre')
    consoleOutput.className = 'consoleOutput'
    consoleOutput.textContent = prints.join('\n')
    byId('workResult').append(consoleOutput)
  }
}

function showStudioGuide() {
  const notes = {
    postcard: 'Use a name up to 32 characters and a message up to 120. Pick `"coast"`, `"rail"`, `"town"` or `"night"` and stamp 1 to 16.',
    ticket: 'Choose a destination up to 32 characters, 1 to 8 seats and a total price of 0 to 9999 whole coins.',
    lanterns: 'Send 1 to 12 colors in an array. Choose `"blue"`, `"mint"`, `"red"`, `"gold"`, `"white"` or `"off"`.',
    mosaic: 'Draw up to 16 rows of 1 to 16 pixels each. Use B for blue, Y for gold, R for red, G for green, W for white, P for purple and a dot for blank.',
    skyline: 'Give each of 1 to 16 buildings a whole number of floors from 1 to 12.',
    sail: 'Supply 2 to 32 pairs of whole numbers from 0 to 8. Each pair is [x, y], starting at the top left.',
    forecast: 'Supply 2 to 12 whole temperatures from -10 to 40 degrees Celsius.',
    maze: 'Draw 3 to 10 rows of 3 to 10 cells each. Use one S, one F, dots for roads and # for walls. Leave a path to the postbox.'
  }
  showDialog('Drawing guide', `<p>Each call makes a picture. Call a function in a loop to create up to 32 frames. Use the arrows to flip through them. Run code to update your preview.</p>
    <p>Use <code>console.log(value)</code> to print up to 100 lines. This local runner supports TypeScript and standard JavaScript, without the browser DOM or imported packages.</p>
    <p>Choose an example to open it as a new program. Your current code stays in My programs.</p>` +
    projects.map(project => `<details class="toolGuide"><summary>${project.title}</summary>
      ${signature(project)}<p>${prose(notes[project.id])}</p>
      <div class="editor"><div class="code">${paintCode(project.id + '(' + project.example.map(value => JSON.stringify(value)).join(', ') + ');')}</div></div>
      <button class="link" data-action="new-example" data-id="${project.id}">${icon('plus')}Open example</button></details>`).join(''))
}

function showPrograms() {
  showDialog('My programs', `<div class="summary"><span>${journey.programs.length} of ${programLimit} spaces used</span>
      ${button('new-program','New program','plus','link')}</div>` +
    journey.programs.map((program,index) => `<button class="row programRow ${index === journey.program ? 'here' : ''}" data-action="program" data-index="${index}">
      ${icon('terminal')}<span>${escapeText(program.name)}<small>${program.code.length} characters</small></span>
      <span class="count">${index === journey.program ? 'Open' : ''}</span>${icon('next')}</button>`).join('') +
      button('program-options','Manage current program','edit','link'))
}

function editProgram(name = '', code = '', rename = false) {
  if (!rename && journey.programs.length >= programLimit) {
    return showDialog('Program shelf full', '<p>Export a backup, then remove a program to make space.</p>' + button('programs','My programs','list','link'))
  }
  showDialog(rename ? 'Rename program' : 'New program', `<form id="programForm">
    <label for="programName">Program name</label>
    <input id="programName" type="text" required maxlength="50" autocomplete="off" placeholder="My program">
    <div class="actions">${button('close','Cancel',null,'link')}
      <button type="submit" class="primary">${rename ? 'Rename' : 'Create program'}</button>
    </div></form>`)
  const input = byId('programName')
  input.value = name.slice(0,50)
  input.focus()
  input.select()
  byId('programForm').querySelector('[data-action="close"]').type = 'button'
  input.oninput = () => input.setCustomValidity('')
  byId('programForm').onsubmit = event => {
    event.preventDefault()
    const title = input.value.trim()
    if (!title) {
      input.setCustomValidity('Give your program a name.')
      input.reportValidity()
      return
    }
    if (rename) journey.programs[journey.program].name = title
    else journey.program = journey.programs.push({name:title, code}) - 1
    openMode('playground')
    byId('source').focus()
  }
}
function manageProgram() {
  const program = journey.programs[journey.program]
  showDialog('Manage program', `<p class="filename">${escapeText(program.name)}</p>` +
    button('rename-program','Rename','edit','row') + button('copy-program','Make a copy','copy','row') +
    button('download-code','Download TypeScript','download','row') +
    button('delete-program','Delete program','trash','row') + button('programs','My programs','back','link'))
}
function downloadCode() {
  const {name,code} = journey.programs[journey.program]
  const filename = name.replace(/[^A-Za-z0-9._-]+/g,'-').replace(/\.ts$/i,'') || 'program'
  downloadFile(filename + '.ts', code, 'text/plain;charset=utf-8')
}
const studioActions = {
  'run-project': () => runStudio(true),
  'project-guide': showProjectGuide,
  'project-hint': showProjectHint,
  'project-example': () => {
    const [,hint,source] = projectStep(projectHere())
    displayCode('One way to build it',hint,source)
  },
  project(element) {
    journey.project = element.dataset.id
    openMode('projects')
  },
  'next-project'() {
    journey.project = nextIn(projects, journey.project, projectDone).id
    openMode('projects')
  },
  remix: () => editProgram(projectHere().title, byId('source').value),
  'run-program': () => runStudio(false),
  'studio-guide': showStudioGuide,
  programs: showPrograms,
  program(element) {
    journey.program = Number(element.dataset.index)
    openMode('playground')
  },
  'program-options': manageProgram,
  'new-program': () => editProgram(),
  'new-example'(element) {
    const project = projects.find(item => item.id === element.dataset.id)
    editProgram(project.title,project.steps.at(-1)[2])
  },
  'rename-program': () => editProgram(journey.programs[journey.program].name,'',true),
  'copy-program': () => editProgram(journey.programs[journey.program].name + ' copy',byId('source').value),
  'download-code': downloadCode,
  'delete-program'() {
    confirmEdit('Delete program?', 'This removes “' + journey.programs[journey.program].name + '” and its code from this save.', 'Delete program', () => {
      journey.programs.splice(journey.program,1)
      journey.program = Math.max(0,journey.program-1)
      openMode('playground')
    })
  }
}
