<?php

use App\Http\Controllers\Transactions\TransactionController;
use App\Http\Controllers\Transactions\TransactionRestController;

Route::middleware(['auth'])
    ->prefix('transactions')
    ->group(function () {
        Route::get('/', [TransactionController::class, 'index'])->name('transactions');
        Route::post('/', [TransactionController::class, 'store'])->name('transactions.store');
        Route::put('//{transactionId}', [TransactionController::class, 'update'])->name('transactions.update');
        Route::delete('//{transactionId}', [TransactionController::class, 'destroy'])->name('transactions.destroy');

        Route::prefix('api')->group(function () {
            Route::get('/', [TransactionRestController::class, 'index'])->name('api.transactions');
        });
    });
