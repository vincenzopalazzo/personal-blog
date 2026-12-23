/**
 * Urara.TS
 * Version: Any
 */

import chalk from 'chalk'
import chokidar from 'chokidar'
import fs from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const config = {
  catch: ['ENOENT', 'EEXIST'],
  extensions: {
    images: ['jpg', 'png', 'webp', 'avif'],
    posts: ['md'],
  },
  images: [''],
}

const building = process.argv[2] === 'build'

const check = (ext: string) => (config.extensions.posts.includes(ext) ? 'src/routes' : 'static')

const log = (color: string, msg: string, dest?: Error | string) =>
  // eslint-disable-next-line no-console
  console.log(
    chalk.dim(`${new Date().toLocaleTimeString()} `)
    + chalk.magentaBright.bold('[urara] ')
    + chalk[color](`${msg} `)
    + chalk.dim(dest ?? ''),
  )

const error = (err: { code: string, message: unknown }) => {
  // Build must fail on missing files. Watch and clean still ignore ENOENT/EEXIST.
  if (!building && config.catch.includes(err.code)) {
    // eslint-disable-next-line no-console
    console.log(
      chalk.dim(`${new Date().toLocaleTimeString()} `)
      + chalk.redBright.bold('[urara] ')
      + chalk.red('error ')
      + chalk.dim(err.message),
    )
    return
  }
  throw err
}

const cpFile = (src: string, { dest = path.join(check(path.parse(src).ext.slice(1)), src.slice(6)), stat = 'copy' } = {}) => {
  const copy = async () => {
    if (config.extensions.images.includes(path.parse(src).ext.slice(1))) {
      const srcStatic = path.join('src/static', src.slice(6))
      const published = path.join('static', src.slice(6))
      await fs.mkdir(path.dirname(srcStatic), { recursive: true })
      await fs.copyFile(src, srcStatic)
      await fs.mkdir(path.dirname(published), { recursive: true })
      await fs.copyFile(src, published)
    }
    else {
      await fs.mkdir(path.dirname(dest), { recursive: true })
      await fs.copyFile(src, dest)
    }
    log('green', `${stat} file`, dest)
  }
  return building ? copy() : copy().catch(error)
}

const rmFile = (src: string, { dest = path.join(check(path.parse(src).ext.slice(1)), src.slice(6)) } = {}) =>
  config.extensions.images.includes(path.parse(src).ext.slice(1))
    ? fs
      .rm(path.join('src/static', src.slice(6)))
      .then(() => fs.rm(path.join('static', src.slice(6))))
      .then(() => log('yellow', 'remove file', dest))
      .catch(error)
    : fs
      .rm(dest)
      .then(() => log('yellow', 'remove file', dest))
      .catch(error)

const mkDir = (
  src: string,
  {
    dest = [path.join('src/routes', src.slice(6)), path.join('static', src.slice(6)), path.join('src/static', src.slice(6))],
  } = {},
) =>
  Promise.all(
    dest.map(target =>
      fs
        .mkdir(target, { recursive: true })
        .then(() => log('green', 'make dir', target)),
    ),
  )

const cpDir = async (src: string) => {
  const files = await fs.readdir(src, { withFileTypes: true })
  await Promise.all(files.map(async (file) => {
    const dest = path.join(src, file.name)
    if (file.isDirectory()) {
      await mkDir(dest)
      await cpDir(dest)
    }
    else if (file.name.startsWith('.')) {
      log('cyan', 'ignore file', dest)
    }
    else {
      await cpFile(dest)
    }
  }))
}

const rmDir = (
  src: string,
  {
    dest = [path.join('src/routes', src.slice(6)), path.join('static', src.slice(6)), path.join('src/static', src.slice(6))],
  } = {},
) =>
  Promise.all(
    dest.map(target =>
      fs
        .rm(target, { force: true, recursive: true })
        .then(() => log('yellow', 'remove dir', target))
        .catch(error),
    ),
  )

const cleanDir = async (src: string) => {
  const files = await fs.readdir(src, { withFileTypes: true })
  await Promise.all(files.map((file) => {
    const dest = path.join(src, file.name)
    if (file.isDirectory())
      return rmDir(dest)
    if (file.name.startsWith('.')) {
      log('cyan', 'ignore file', dest)
      return Promise.resolve()
    }
    return rmFile(dest)
  }))
}

const build = async () => {
  await Promise.all([
    mkDir('static', { dest: ['static'] }),
    mkDir('src/static', { dest: ['src/static'] }),
  ])
  await cpDir('urara')
}

const clean = async () => {
  await cleanDir('urara')
  await rmDir('static', { dest: ['static'] })
  await rmDir('src/static', { dest: ['src/static'] })
}

const run = async () => {
  switch (process.argv[2]) {
    case 'watch':
      {
        const watcher = chokidar.watch('urara', {
          ignored: (file: string) => path.basename(file).startsWith('.'),
        })
        watcher
          .on('add', file => cpFile(file))
          .on('change', file => cpFile(file, { stat: 'update' }))
          .on('unlink', file => rmFile(file))
          .on('addDir', dir => mkDir(dir).catch(error))
          .on('unlinkDir', dir => rmDir(dir))
          .on('error', err => log('red', 'error', err))
          .on('ready', () => log('cyan', 'copy complete. ready for changes'))
        process
          .on('SIGINT', () => {
            log('red', 'sigint')
            void clean().finally(() => watcher?.close())
          })
          .on('SIGTERM', () => {
            log('red', 'sigterm')
            watcher?.close()
          })
          .on('exit', () => {
            log('red', 'exit')
          })
      }
      break
    case 'build':
      await build()
      break
    case 'clean':
      await clean()
      break
    default:
      log('red', 'error', 'invalid arguments')
      break
  }
}

run().catch((err: unknown) => {
  const failure = err as { code?: string, message?: unknown }
  try {
    error({ code: failure.code ?? 'ERR', message: failure.message ?? err })
  }
  catch (thrown) {
    console.error(thrown)
  }
  process.exitCode = 1
})
