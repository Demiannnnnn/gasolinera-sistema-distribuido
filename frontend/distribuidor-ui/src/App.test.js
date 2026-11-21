import { render, screen } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios');

test('renders monitor de distribuidores header', () => {
  axios.get.mockReturnValue(new Promise(() => {}));
  render(<App />);
  const headerElement = screen.getByText(/Monitor de Distribuidores/i);
  expect(headerElement).toBeInTheDocument();
});

