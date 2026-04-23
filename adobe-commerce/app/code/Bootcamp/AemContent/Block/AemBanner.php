<?php
namespace Bootcamp\AemContent\Block;

use Magento\Framework\View\Element\Template;
use Magento\Framework\HTTP\Client\Curl;

class AemBanner extends Template
{
    private Curl $curl;

    public function __construct(
        Template\Context $context,
        Curl $curl,
        array $data = []
    ) {
        parent::__construct($context, $data);
        $this->curl = $curl;
    }

    public function getAemContent(): array
    {
        $aemUrl = $this->getData('aem_url')
            ?: 'http://172.31.123.25:4502/content/experience-fragments/bootcamp-gustavo/banner-promo-bootcamp/master.model.json';

        try {
            $this->curl->setCredentials('admin', 'admin');
            $this->curl->setTimeout(5);
            $this->curl->get($aemUrl);

            $response = $this->curl->getBody();
            $data = json_decode($response, true);

            return [
                'title' => $data[':items']['root'][':items']['title']
                    ['text'] ?? 'Bootcamp 2026',
                'text'  => $data[':items']['root'][':items']['text']
                    ['text'] ?? '',
                'success' => true,
            ];
        } catch (\Exception $e) {
            return [
                'title'   => 'Bootcamp 2026',
                'text'    => 'Conteudo indisponivel no momento.',
                'success' => false,
            ];
        }
    }
}