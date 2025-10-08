import {useLoaderData} from 'react-router';
import {CartForm} from '@shopify/hydrogen';

export async function action({request, context}) {
  // The Skeleton template already has a cart handler which is passed
  // to the loader and action context.
  const {cart} = context;

  console.log('=== Cart Action Started ===');
  
  const formData = await request.formData();
  const {action, inputs} = CartForm.getFormInput(formData);

  console.log('Cart action called:', action);
  console.log('Cart inputs:', inputs);
  console.log('Form data entries:');
  for (const [key, value] of formData.entries()) {
    console.log(`  ${key}: ${value}`);
  }

  if (!action) {
    console.log('No action provided - throwing error');
    throw new Error('No action provided');
  }

  let result;

  switch (action) {
    case CartForm.ACTIONS.LinesAdd:
      console.log('Adding lines to cart:', inputs.lines);
      result = await cart.addLines(inputs.lines);
      console.log('Cart add result:', result);
      break;
    case CartForm.ACTIONS.LinesUpdate:
      console.log('Updating lines in cart:', inputs.lines);
      result = await cart.updateLines(inputs.lines);
      console.log('Cart update result:', result);
      break;
    case CartForm.ACTIONS.LinesRemove:
      console.log('Removing lines from cart:', inputs.lineIds);
      result = await cart.removeLines(inputs.lineIds);
      console.log('Cart remove result:', result);
      break;
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;
      const discountCodes = formDiscountCode ? [formDiscountCode] : [];
      discountCodes.push(...inputs.discountCodes);
      console.log('Updating discount codes:', discountCodes);
      result = await cart.updateDiscountCodes(discountCodes);
      console.log('Cart discount update result:', result);
      break;
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate:
      result = await cart.updateBuyerIdentity(inputs.buyerIdentity);
      break;
    
    default:
      console.log('Unknown action - throwing error');
      throw new Error(`${action} cart action is not defined`);
  }

  // Set cart ID in cookies - this is crucial for root cart loader
  const headers = cart.setCartId(result.cart.id);
  
  console.log('Final cart result:', result);
  console.log('Cart errors:', result.errors);
  console.log('Cart ID set in cookies:', result.cart.id);

  // Check for errors
  if (result.errors && result.errors.length > 0) {
    console.error('Cart errors found:', result.errors);
    throw new Error(result.errors[0].message);
  }

  const redirectTo = formData.get('redirectTo') ?? null;
  console.log('Redirect to:', redirectTo);
  
  if (typeof redirectTo === 'string') {
    console.log('Performing redirect to:', redirectTo);
    headers.set('Location', redirectTo);
    console.log('Action returning redirect response');
    return new Response(null, {status: 303, headers});
  }

  console.log('Action returning data response:', {
    cart: result.cart,
    errors: result.errors || [],
  });
  console.log('=== Cart Action Completed ===');

  // Return the updated cart data
  return {
    cart: result.cart,
    errors: result.errors || [],
  };
}

export async function loader({context}) {
  const {cart} = context;
  const cartData = await cart.get();
  
  console.log('Cart loader called, cart data:', cartData);
  
  return {
    cart: cartData,
  };
}

export default function Cart() {
  const {cart} = useLoaderData();
  
  console.log('Cart component rendered, cart:', cart);
  
  return (
    <div className="cart">
      <h1>Cart</h1>
      <p>Cart items: {cart?.totalQuantity || 0}</p>
      <p>Cart lines: {cart?.lines?.nodes?.length || 0}</p>
      <p>Cart ID: {cart?.id}</p>
      {/* Add your cart components here */}
    </div>
  );
}