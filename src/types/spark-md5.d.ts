declare module 'spark-md5' {
  const SparkMD5: {
    ArrayBuffer: new () => {
      append(data: string | ArrayBuffer | Uint8Array | number[]): void
      end(): string
      getState(): unknown
      setState(state: unknown): void
      destroy(): void
    }
    hash(data: ArrayBuffer | string): string
    hashBinary(data: ArrayBuffer | string): string
  }
  export default SparkMD5
}
