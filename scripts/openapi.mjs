import { generateService } from '@umijs/openapi'

generateService({
  requestLibPath: "import request from '@/request'",
  schemaPath: 'http://localhost:8123/api/v3/api-docs',
  // 注意：@umijs/openapi 会把 apiPrefix 原样嵌入模板字面量，必须自带引号，否则生成 ${/api} 这种错误代码
  apiPrefix: "'/api'",
  serversPath: './src',
  // 固定生成的控制器文件名，避免中文 tag 产生拼音文件名导致 import 失效
  hook: {
    customFileNames: (_operationObject, apiPath) => {
      if (apiPath.startsWith('/user')) {
        return ['userController']
      }
      if (apiPath.startsWith('/picture')) {
        return ['pictureController']
      }
      if (apiPath.startsWith('/space')) {
        return ['spaceController']
      }
      if (apiPath.startsWith('/file')) {
        return ['fileController']
      }
      if (apiPath.startsWith('/health')) {
        return ['healthController']
      }
      return []
    },
  },
}).catch((error) => {
  console.error('OpenAPI 代码生成失败：', error)
  process.exit(1)
})
