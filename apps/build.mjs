import { randomBytes } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { build } from 'vite'

const apps = import.meta.dirname
const root = resolve(apps, '..')
const release = join(root, 'release')
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const target = process.argv[2]
if (!['win', 'apk', 'all'].includes(target)) throw Error('Chọn win, apk hoặc all.')
if (!existsSync(join(apps, 'node_modules/@capacitor/cli/bin/capacitor')))
  throw Error('Chạy npm run apps:setup trước khi đóng gói.')

function run(program, args, cwd = apps) {
  const result = spawnSync(program, args, { cwd, stdio: 'inherit', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(program + ' kết thúc với mã ' + result.status)
}

async function windows() {
  const { build: pack, Platform, Arch } = await import('electron-builder')
  const { default: sharp } = await import('sharp')
  const resources = join(apps, 'resources')
  mkdirSync(resources, { recursive: true })
  const layers = await Promise.all(
    [16, 32, 48, 64, 128, 256].map((size) =>
      sharp(join(apps, 'web/crown-512.png')).resize(size).png().toBuffer(),
    ),
  )
  const header = Buffer.alloc(6 + 16 * layers.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(layers.length, 4)
  let offset = header.length
  layers.forEach((image, i) => {
    const pos = 6 + 16 * i
    header[pos] = header[pos + 1] = image.readUInt32BE(16) % 256
    header.writeUInt16LE(1, pos + 4)
    header.writeUInt16LE(32, pos + 6)
    header.writeUInt32LE(image.length, pos + 8)
    header.writeUInt32LE(offset, pos + 12)
    offset += image.length
  })
  writeFileSync(join(resources, 'icon.ico'), Buffer.concat([header, ...layers]))
  const output = join(root, '.build/windows')
  const file = 'Tien-Vua-Windows-x64.exe'
  await pack({
    projectDir: apps,
    targets: Platform.WINDOWS.createTarget('portable', Arch.x64),
    config: {
      appId: 'com.phuvinhai.tienvua',
      productName: 'Tiễn Vua',
      extraMetadata: { version: manifest.version, homepage: manifest.homepage },
      directories: { output, buildResources: resources },
      files: ['main.cjs', 'web/**/*'],
      npmRebuild: false,
      asar: true,
      win: { icon: 'resources/icon.ico', signExecutable: false },
      portable: { artifactName: file, requestExecutionLevel: 'user', unpackDirName: false },
    },
  })
  copyFileSync(join(output, file), join(release, file))
  console.log(join(release, file))
}

function android() {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT
  if (!sdk) throw Error('Đặt ANDROID_HOME tới Android SDK.')
  const signer = join(sdk, 'build-tools/35.0.0/lib/apksigner.jar')
  if (!existsSync(signer)) throw Error('Cần Android SDK Build-Tools 35.0.0.')
  const jdk = (name) => (process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', name) : name)
  const project = join(apps, 'android')
  const icons = join(project, 'app/src/main/res/drawable-nodpi')
  mkdirSync(icons, { recursive: true })
  copyFileSync(join(apps, 'web/crown-512.png'), join(icons, 'crown.png'))
  run(process.execPath, ['node_modules/@capacitor/cli/bin/capacitor', 'sync', 'android'])
  run(
    jdk('java'),
    [
      '-cp',
      'gradle/wrapper/gradle-wrapper.jar',
      'org.gradle.wrapper.GradleWrapperMain',
      ':app:assembleRelease',
      '--console=plain',
      '--max-workers=4',
    ],
    project,
  )
  const keys = join(homedir(), '.android/tien-vua')
  const store = join(keys, 'release.p12')
  const pass = join(keys, 'release.pass')
  if (!existsSync(store) && !existsSync(pass)) {
    mkdirSync(keys, { recursive: true, mode: 0o700 })
    writeFileSync(pass, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 })
    run(jdk('keytool'), [
      '-genkeypair',
      '-keystore',
      store,
      '-storetype',
      'PKCS12',
      '-storepass:file',
      pass,
      '-alias',
      'tien-vua',
      '-keyalg',
      'RSA',
      '-keysize',
      '3072',
      '-validity',
      '10000',
      '-dname',
      'CN=Tien Vua',
    ])
    console.log('Sao lưu riêng thư mục khóa ký Android tại ' + keys)
  }
  if (!existsSync(store) || !existsSync(pass)) throw Error('Khôi phục đủ hai tệp khóa tại ' + keys)
  const apk = 'Tien-Vua-Android.apk'
  const work = join(project, 'app/build/outputs/apk/release')
  run(
    jdk('java'),
    [
      '-jar',
      signer,
      'sign',
      '--ks',
      store,
      '--ks-pass',
      'file:' + pass,
      '--ks-key-alias',
      'tien-vua',
      '--out',
      apk,
      'app-release-unsigned.apk',
    ],
    work,
  )
  run(jdk('java'), ['-jar', signer, 'verify', '--verbose', apk], work)
  copyFileSync(join(work, apk), join(release, apk))
  console.log(join(release, apk))
}

mkdirSync(release, { recursive: true })
await build({ root, mode: 'game', build: { outDir: join(apps, 'web'), emptyOutDir: true } })
if (target === 'win' || target === 'all') await windows()
if (target === 'apk' || target === 'all') android()
