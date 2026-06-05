#!/usr/bin/env node
/**
 * Cordova after_prepare hook
 * 1. 修正簽署設定（Manual signing，設定正確 Team 和 Profile）
 * 2. 修正 Pods 框架名稱（Pods_____→ Pods_快速點單，實際建置名稱保留中文）
 * 3. 確保 xcscheme 包含 Pods-快速點單 建置目標
 *
 * 注意：不再手動加入 [CP] Copy XCFrameworks 到主目標，
 *       因 Pods 各 pod 目標已自帶此 phase，重複加入會導致 "Multiple commands produce" 錯誤。
 */

const fs = require('fs');
const path = require('path');

const DEBUG_TEAM      = '75PPBUF773';
const RELEASE_TEAM    = 'R85X6HG46W';
const DEBUG_PROFILE   = 'freeshops-developer26';
const RELEASE_PROFILE = 'freeshops-distribution26';
const PODS_TARGET_UUID = '1ED1850D5F540188C189E51FCC11FF95';

module.exports = function(context) {
  const platforms = context.opts.platforms || context.opts.cordova.platforms || [];
  if (!platforms.includes('ios')) return;

  const iosPlatformPath = path.join(context.opts.projectRoot, 'platforms', 'ios');
  if (!fs.existsSync(iosPlatformPath)) return;

  const files = fs.readdirSync(iosPlatformPath);
  const xcodeprojDir = files.find(f => f.endsWith('.xcodeproj'));
  if (!xcodeprojDir) { console.log('[Hook] 找不到 .xcodeproj，跳過'); return; }

  const pbxprojPath = path.join(iosPlatformPath, xcodeprojDir, 'project.pbxproj');
  if (!fs.existsSync(pbxprojPath)) { console.log('[Hook] 找不到 project.pbxproj，跳過'); return; }

  let lines = fs.readFileSync(pbxprojPath, 'utf8').split('\n');
  const projectName = xcodeprojDir.replace('.xcodeproj', '');

  // ── 1. 移除意外殘留的 [CP] Copy XCFrameworks（若 Cordova 舊版本重新加入）────
  const copyXCIdx = lines.findIndex(l =>
    l.includes('Copy XCFrameworks') && !l.includes('Check Pods')
  );
  if (copyXCIdx !== -1) {
    // 移除 buildPhases 清單中的參考行
    lines = lines.filter(l =>
      !(l.includes('Copy XCFrameworks') && !l.includes('Check Pods'))
    );
    console.log('[Hook] 已移除重複的 [CP] Copy XCFrameworks 參考');
  }

  // ── 2. 修正簽署設定（Manual） ─────────────────────────────────────────────
  // pbxproj 結構：每個 XCBuildConfiguration block 裡，
  //   CODE_SIGN_STYLE 在 buildSettings{} 內，
  //   name = Debug/Release 在 buildSettings 的 }; 之後。
  // 掃描 CODE_SIGN_STYLE = Manual，往後最多 5 行找 name，決定 team/profile。
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();

    // 移除 [sdk=iphoneos*] 變體（可能殘留）
    if (t.includes('"DEVELOPMENT_TEAM[sdk=iphoneos*]"') ||
        t.includes('"PROVISIONING_PROFILE_SPECIFIER[sdk=iphoneos*]"')) {
      lines.splice(i, 1); i--; continue;
    }

    // 找到 CODE_SIGN_STYLE 行（Manual 或 Automatic）
    if (t === 'CODE_SIGN_STYLE = Manual;' || t === 'CODE_SIGN_STYLE = Automatic;') {
      // 強制設為 Manual
      lines[i] = lines[i].replace('Automatic', 'Manual');

      // 往後找 name = Debug/Release（最多掃 25 行）
      let configName = null;
      for (let j = i + 1; j <= i + 25 && j < lines.length; j++) {
        const u = lines[j].trim();
        if (u === 'name = Debug;') { configName = 'Debug'; break; }
        if (u === 'name = Release;') { configName = 'Release'; break; }
      }
      if (!configName) continue;

      // 判斷此 block 是否為主 app target（含 PRODUCT_BUNDLE_IDENTIFIER）
      // 往前掃最多 60 行確認
      let isAppTarget = false;
      for (let j = i - 1; j >= Math.max(0, i - 60); j--) {
        if (lines[j].includes('PRODUCT_BUNDLE_IDENTIFIER')) { isAppTarget = true; break; }
        if (lines[j].trim() === 'buildSettings = {') break;
      }

      const indent = lines[i].match(/^(\s*)/)[1];
      const team    = configName === 'Debug' ? DEBUG_TEAM    : RELEASE_TEAM;
      const profile = configName === 'Debug' ? DEBUG_PROFILE : RELEASE_PROFILE;

      // 收集此 buildSettings block 裡已存在的 key（往前到 buildSettings = {）
      let blockStart = i;
      for (let j = i; j >= 0; j--) {
        if (lines[j].trim() === 'buildSettings = {') { blockStart = j; break; }
      }
      const blockSlice = lines.slice(blockStart, i + 1).join('\n');

      const hasDT  = /DEVELOPMENT_TEAM =/.test(blockSlice);
      const hasPPS = /PROVISIONING_PROFILE_SPECIFIER =/.test(blockSlice);

      // 要插入的新行（從 CODE_SIGN_STYLE 之後插入）
      const toInsert = [];
      if (!hasDT)  toInsert.push(`${indent}DEVELOPMENT_TEAM = "${team}";`);
      if (!hasPPS && isAppTarget) toInsert.push(`${indent}PROVISIONING_PROFILE_SPECIFIER = "${profile}";`);

      if (toInsert.length) {
        lines.splice(i + 1, 0, ...toInsert);
        i += toInsert.length; // 跳過剛插入的行，避免重複處理
      } else {
        // 已存在則替換
        for (let j = blockStart; j <= i; j++) {
          if (/DEVELOPMENT_TEAM =/.test(lines[j]))
            lines[j] = lines[j].replace(/DEVELOPMENT_TEAM = "[^"]*"/, `DEVELOPMENT_TEAM = "${team}"`);
          if (isAppTarget && /PROVISIONING_PROFILE_SPECIFIER =/.test(lines[j]))
            lines[j] = lines[j].replace(/PROVISIONING_PROFILE_SPECIFIER = "[^"]*"/, `PROVISIONING_PROFILE_SPECIFIER = "${profile}"`);
        }
      }
    }
  }

  // ── 2b. 修正 Pods 框架名稱：Pods_____ → Pods_快速點單 ───────────────────────
  // CocoaPods 產生 pbxproj 時誤以為 :c99extidentifier 會把中文轉成底線，
  // 但 Xcode 實際建置結果保留中文字，故實際檔案是 Pods_快速點單.framework
  const WRONG_PODS_NAME = 'Pods_____.framework';
  const CORRECT_PODS_NAME = `Pods_${projectName}.framework`;
  lines = lines.map(l => l.replace(new RegExp(WRONG_PODS_NAME, 'g'), CORRECT_PODS_NAME));

  console.log('[Hook] 已修正簽署設定（Manual signing）');
  fs.writeFileSync(pbxprojPath, lines.join('\n'), 'utf8');

  // ── 3. 修正 Pods-快速點單-resources.sh 路徑 ────────────────────────────────
  // Archive 建置：pod 產出物平鋪在 PODS_CONFIGURATION_BUILD_DIR（無子目錄）
  // Debug 建置：pod 產出物在 PODS_CONFIGURATION_BUILD_DIR/[PodName]/（有子目錄）
  // 修正：將 UserMessagingPlatformResources.bundle 的安裝改為執行期雙路徑備援
  const resourcesShPath = path.join(
    iosPlatformPath,
    'Pods', 'Target Support Files', `Pods-${projectName}`,
    `Pods-${projectName}-resources.sh`
  );
  if (fs.existsSync(resourcesShPath)) {
    let sh = fs.readFileSync(resourcesShPath, 'utf8');
    const alreadyFixed = sh.includes('install_ump_bundle');
    if (!alreadyFixed) {
      // 把所有 install_resource "...UserMessagingPlatformResources.bundle" 呼叫（不論路徑）
      // 換成 install_ump_bundle 函式定義 + 呼叫
      // Debug 直接建置：bundle 在 PODS_CONFIGURATION_BUILD_DIR/GoogleUserMessagingPlatform/
      // Archive 建置（SKIP_INSTALL=YES）：bundle 被 Xcode 重導向到 OBJROOT/UninstalledProducts/PLATFORM_NAME/
      const FUNC =
        'install_ump_bundle() {\n' +
        '  local SUBDIR="${PODS_CONFIGURATION_BUILD_DIR}/GoogleUserMessagingPlatform/UserMessagingPlatformResources.bundle"\n' +
        '  local UNINSTALLED="${OBJROOT}/UninstalledProducts/${PLATFORM_NAME}/UserMessagingPlatformResources.bundle"\n' +
        '  if [[ -e "$SUBDIR" ]]; then\n' +
        '    install_resource "$SUBDIR"\n' +
        '  elif [[ -e "$UNINSTALLED" ]]; then\n' +
        '    install_resource "$UNINSTALLED"\n' +
        '  else\n' +
        '    install_resource "$SUBDIR"\n' +
        '  fi\n' +
        '}';
      // 先移除已有的（舊版）修正段落，再插入新函式 + 換掉呼叫
      let fixedSh = sh
        .replace(/  install_resource "[^"]*UserMessagingPlatformResources\.bundle"/g, '  install_ump_bundle');
      // 在第一個 install_resource 函式定義之後插入新函式
      fixedSh = fixedSh.replace(
        /^(install_resource\(\)\n\{[\s\S]*?\n\})/m,
        (match) => match + '\n' + FUNC
      );
      if (fixedSh !== sh) {
        fs.writeFileSync(resourcesShPath, fixedSh, 'utf8');
        console.log('[Hook] 已修正 resources.sh：加入 install_ump_bundle（Debug/Archive 三段 fallback）');
      }
    }
  }

  // ── 4. 確保 xcscheme 包含 Pods-快速點單 建置目標 ───────────────────────────
  const schemePath = path.join(
    iosPlatformPath,
    `${projectName}.xcworkspace`,
    'xcshareddata', 'xcschemes', `${projectName}.xcscheme`
  );
  if (fs.existsSync(schemePath)) {
    let scheme = fs.readFileSync(schemePath, 'utf8');
    if (!scheme.includes(PODS_TARGET_UUID)) {
      const PODS_ENTRY = `         <BuildActionEntry
            buildForTesting = "YES"
            buildForRunning = "YES"
            buildForProfiling = "YES"
            buildForArchiving = "YES"
            buildForAnalyzing = "YES">
            <BuildableReference
               BuildableIdentifier = "primary"
               BlueprintIdentifier = "${PODS_TARGET_UUID}"
               BuildableName = "Pods_${projectName}.framework"
               BlueprintName = "Pods-${projectName}"
               ReferencedContainer = "container:Pods/Pods.xcodeproj">
            </BuildableReference>
         </BuildActionEntry>\n`;
      scheme = scheme.replace('<BuildActionEntries>', '<BuildActionEntries>\n' + PODS_ENTRY);
      fs.writeFileSync(schemePath, scheme, 'utf8');
      console.log('[Hook] 已在 xcscheme 加入 Pods-快速點單 建置目標');
    }
  }
};
