
class Mutex {
    constructor() {
        this.ocupado = false;
        this.fila = [];
    }

    async adquirir() {
        if (!this.ocupado) {
            this.ocupado = true;
            return;
        }

        await new Promise(resolve => {
            this.fila.push(resolve);
        });
    }

    liberar() {
        if (this.fila.length > 0) {
            const proxima = this.fila.shift();
            proxima();
        } else {
            this.ocupado = false;
        }
    }
}

class Conta {
    constructor() {
        this.saldo = 1000;
        this.mutex = new Mutex();
    }

    async depositar(valor, nomeUsuario) {
        await this.mutex.adquirir();

        try {
            if (valor > 0) {
                console.log(`${nomeUsuario} está depositando R$ ${valor}`);

                await new Promise(resolve =>
                    setTimeout(resolve, 500)
                );

                this.saldo += valor;

                console.log(`Depósito realizado! Saldo: R$ ${this.saldo}\n`);
            } else {
                console.log("Valor inválido!");
            }
        } finally {
            this.mutex.liberar();
        }
    }

    async retirar(valor, nomeUsuario) {
        await this.mutex.adquirir();

        try {
            if (valor > 0 && this.saldo >= valor) {
                console.log(`${nomeUsuario} está retirando R$ ${valor}`);

                await new Promise(resolve =>
                    setTimeout(resolve, 500)
                );

                this.saldo -= valor;

                console.log(`Saque realizado! Saldo: R$ ${this.saldo}\n`);
            } else {
                console.log(`${nomeUsuario}: Saque não autorizado!\n`);
            }
        } finally {
            this.mutex.liberar();
        }
    }

    async consultarSaldo() {
        await this.mutex.adquirir();

        try {
            console.log(`Saldo atual: R$ ${this.saldo}`);
            return this.saldo;
        } finally {
            this.mutex.liberar();
        }
    }
}

async function usuario(nome, conta, operacoes) {
    for (const acao of operacoes) {
        if (acao.tipo === "depositar") {
            await conta.depositar(acao.valor, nome);
        } else {
            await conta.retirar(acao.valor, nome);
        }
    }
}

async function main() {
    const conta = new Conta();

    console.log("=== MONITOR DE CONTA BANCÁRIA ===\n");
    console.log(`Saldo inicial: R$ ${conta.saldo}\n`);

    await Promise.all([
        usuario("Usuario 1", conta, [
            { tipo: "depositar", valor: 500 },
            { tipo: "retirar", valor: 200 }
        ]),

        usuario("Usuario 2", conta, [
            { tipo: "retirar", valor: 300 },
            { tipo: "depositar", valor: 1000 }
        ]),

        usuario("Usuario 3", conta, [
            { tipo: "depositar", valor: 250 },
            { tipo: "retirar", valor: 150 }
        ])
    ]);

    console.log("=== OPERACOES FINALIZADAS ===");

    await conta.consultarSaldo();
}

main();
