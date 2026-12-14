import { askBot } from './bot-ask.mjs'

export default function activate(orca) {
  orca.panels.handle('gemlatch.preview', ({ bot, task, question, files }) =>
    askBot(bot, { task, question, files, send: false })
  )
}
