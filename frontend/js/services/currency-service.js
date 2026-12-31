/*
 * CurrencyService – GET /currency/convert.
 * Our backend calls the external ExchangeRate-API, so the API key never reaches the browser.
 */
const CurrencyService = {
    convert: function (amount, from, to, onSuccess, onError) {
        RestClient.get("currency/convert?" + $.param({ amount: amount, from: from, to: to }), onSuccess, onError);
    }
};
