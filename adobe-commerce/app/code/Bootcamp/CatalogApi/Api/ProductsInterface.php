<?php
namespace Bootcamp\CatalogApi\Api;

interface ProductsInterface
{
    /**
     * @return mixed[]
     */
    public function getProducts(): array;
}