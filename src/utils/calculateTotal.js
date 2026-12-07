// do the math to the list of items then added those total to give a final total for all items

export const calculateTotal = (itemsWithPrices) => {
  let total = 0;

  for (const item of itemsWithPrices) {
    total += item.quantity * item.price;
  }

  return total;
};