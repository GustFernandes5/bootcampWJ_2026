<?php
namespace Bootcamp\CatalogApi\Model;

use Bootcamp\CatalogApi\Api\ProductsInterface;
use Magento\Catalog\Api\ProductRepositoryInterface;
use Magento\Framework\Api\SearchCriteriaBuilder;

class ProductsModel implements ProductsInterface
{
    public function __construct(
        private ProductRepositoryInterface $productRepository,
        private SearchCriteriaBuilder $searchCriteriaBuilder
    ) {}

    public function getProducts(): array
    {
        $searchCriteria = $this->searchCriteriaBuilder
            ->setPageSize(100)
            ->create();

        $products = $this->productRepository->getList($searchCriteria);
        $result = [];

        foreach ($products->getItems() as $product) {
            $result[] = [
                'id'                  => $product->getId(),
                'sku'                 => $product->getSku(),
                'name'                => $product->getName(),
                'price'               => $product->getPrice(),
                'bootcamp_highlight'  => $product->getData('bootcamp_highlight') ?? false,
                'tech_stack' => $product->getCustomAttribute('tech_stack')
                              ? $product->getResource()           
                                        ->getAttribute('tech_stack')
                                        ->getSource()
                                        ->getOptionText($product->getCustomAttribute('tech_stack')->getValue())
                                        : '',
            ];
        }

        return $result;
    }
}