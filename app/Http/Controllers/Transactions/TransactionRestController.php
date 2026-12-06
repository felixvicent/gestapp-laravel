<?php

namespace App\Http\Controllers\Transactions;

use App\DTOs\Transactions\TransactionFilterDTO;
use App\Http\Controllers\Controller;
use App\Http\Requests\Transaction\FilterTransactionRequest;
use App\Services\TransactionService;

class TransactionRestController extends Controller
{
    public function __construct(private readonly TransactionService $transactionService) {}

    public function index(FilterTransactionRequest $request)
    {
        $filters = TransactionFilterDTO::fromRequest($request);

        return response()->json(
            $this->transactionService->getTransactions($request->user(), $filters),
        );

    }
}
