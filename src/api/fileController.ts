// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 测试文件下载（仅管理员） 文件名按 RFC 5987 标准进行 UTF-8 编码，支持中文文件名 GET /file/test/download/ */
export async function testDownloadFile(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.testDownloadFileParams,
  options?: { [key: string]: any },
) {
  return request<any>(`/api/file/test/download/`, {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 测试文件上传（仅管理员） POST /file/test/upload */
export async function testUploadFile(body: {}, options?: { [key: string]: any }) {
  return request<API.BaseResponseString>(`/api/file/test/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
