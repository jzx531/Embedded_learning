import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const B=path.dirname(fileURLToPath(import.meta.url)),task=path.dirname(B);
const skill='C:/Users/Jiang ZiXian/.codex/plugins/cache/openai-primary-runtime/presentations/26.905.11957/skills/presentations';
process.env.RUNTIME_NODE_MODULES='C:/Users/Jiang ZiXian/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const source=path.join(B,'source.pptx');
const result=await finalizePresentation({workspaceDir:task,candidatePath:path.join(B,'candidate-preserved.pptx'),finalPath:path.join(task,'output','26.12.5_二维速度算法_图解精简版.pptx'),
 pythonExecutable:'C:/Users/Jiang ZiXian/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',
 integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
 layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry','--validate-heading-fit','--require-native-table-slide','8'],requiredNativeTableOwnerSlides:[8],requiredNativeChartOwnerSlides:[2],requiredEmbeddedWorkbookChartOwnerSlides:[2],
 fontPolicy:{basis:'reference',families:['Arial'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:path.join(B,'final-validation.json')});
console.log('Final:',result.finalPath,'Integrity:',result.packageIntegrity.status,'Layout findings:',result.presentationLayout.findingCount);
