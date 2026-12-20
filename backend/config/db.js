import sql from 'mssql/msnodesqlv8.js';

function buildDbConfig() {
  const server = process.env.DB_SERVER || 'LAPTOP-6EDKTUUI';
  const database = process.env.DB_DATABASE || 'AgroGestionDB';
  const driver = process.env.DB_ODBC_DRIVER || 'ODBC Driver 18 for SQL Server';
  const trustCert = process.env.DB_TRUST_CERT !== 'false' ? 'yes' : 'no';

  return {
    connectionString: `Driver={${driver}};Server=${server};Database=${database};Trusted_Connection=Yes;TrustServerCertificate=${trustCert};`,
    connectionTimeout: 30000,
    requestTimeout: 30000,
  };
}

let poolPromise;

export function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(buildDbConfig()).connect();
  }
  return poolPromise;
}

export { sql };