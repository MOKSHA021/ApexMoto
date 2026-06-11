package com.apexmoto.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RabbitMQ infrastructure configuration.
 *
 * Topology:
 *   Exchange: apexmoto.scraping (direct)
 *       ├── Queue: apexmoto.scraping.specs    (routing key: scrape.specs)
 *       ├── Queue: apexmoto.scraping.prices   (routing key: scrape.prices)
 *       └── Queue: apexmoto.scraping.dlq      (dead-letter queue)
 */
@Configuration
public class RabbitMQConfig {

    // Exchange
    public static final String SCRAPING_EXCHANGE = "apexmoto.scraping";

    // Queues
    public static final String SPECS_QUEUE = "apexmoto.scraping.specs";
    public static final String PRICES_QUEUE = "apexmoto.scraping.prices";
    public static final String DLQ = "apexmoto.scraping.dlq";

    // Routing keys
    public static final String SPECS_ROUTING_KEY = "scrape.specs";
    public static final String PRICES_ROUTING_KEY = "scrape.prices";

    // --- Exchange ---

    @Bean
    public DirectExchange scrapingExchange() {
        return ExchangeBuilder
                .directExchange(SCRAPING_EXCHANGE)
                .durable(true)
                .build();
    }

    // --- Queues ---

    @Bean
    public Queue specsQueue() {
        return QueueBuilder
                .durable(SPECS_QUEUE)
                .withArgument("x-dead-letter-exchange", "")
                .withArgument("x-dead-letter-routing-key", DLQ)
                .withArgument("x-message-ttl", 300000) // 5 min TTL
                .build();
    }

    @Bean
    public Queue pricesQueue() {
        return QueueBuilder
                .durable(PRICES_QUEUE)
                .withArgument("x-dead-letter-exchange", "")
                .withArgument("x-dead-letter-routing-key", DLQ)
                .withArgument("x-message-ttl", 300000)
                .build();
    }

    @Bean
    public Queue deadLetterQueue() {
        return QueueBuilder
                .durable(DLQ)
                .build();
    }

    // --- Bindings ---

    @Bean
    public Binding specsBinding(Queue specsQueue, DirectExchange scrapingExchange) {
        return BindingBuilder
                .bind(specsQueue)
                .to(scrapingExchange)
                .with(SPECS_ROUTING_KEY);
    }

    @Bean
    public Binding pricesBinding(Queue pricesQueue, DirectExchange scrapingExchange) {
        return BindingBuilder
                .bind(pricesQueue)
                .to(scrapingExchange)
                .with(PRICES_ROUTING_KEY);
    }

    // --- Serialization ---

    @Bean
    public MessageConverter jackson2JsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory,
                                         MessageConverter messageConverter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(messageConverter);
        return template;
    }
}
