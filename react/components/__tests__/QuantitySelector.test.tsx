import React from 'react'
import { render, screen, fireEvent, act } from '@vtex/test-tools/react'
import { ToastContext } from '@vtex/styleguide/lib/ToastProvider'

import QuantitySelector from '../QuantitySelector'

describe('<QuantitySelector />', () => {
  it('should change from dropdown to input after quantity exceeds max value', () => {
    const onChange = jest.fn()

    render(
      <QuantitySelector id="1" value={5} maxValue={50} onChange={onChange} />
    )

    const [dropdown] = screen.getAllByRole('combobox')

    expect(dropdown).toHaveValue('5')

    fireEvent.change(dropdown, { target: { value: '10' } })

    expect(onChange).toHaveBeenLastCalledWith(10)
    expect(dropdown).not.toBeInTheDocument()

    const [input] = screen.getAllByRole('textbox')

    expect(input).toHaveValue('10')
  })

  it('should change back to dropdown after changing the value to under max value', () => {
    const onChange = jest.fn()

    render(
      <QuantitySelector id="1" value={10} maxValue={50} onChange={onChange} />
    )

    const [input] = screen.getAllByRole('textbox')

    fireEvent.change(input, { target: { value: '5' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenLastCalledWith(5)
    expect(input).not.toBeInTheDocument()
  })

  it("shouldn't display default measurement unit value", () => {
    render(
      <QuantitySelector
        id="1"
        value={1}
        maxValue={50}
        onChange={jest.fn()}
        measurementUnit="un"
      />
    )

    const [dropdown] = screen.getAllByRole('combobox')

    expect(dropdown).toHaveDisplayValue('1')
  })

  it("shouldn't display raw quantity value when unit multiplier exists", () => {
    const onChange = jest.fn()

    render(
      <QuantitySelector
        id="1"
        value={1}
        maxValue={50}
        onChange={onChange}
        unitMultiplier={0.5}
        measurementUnit="kg"
      />
    )

    const [dropdown] = screen.getAllByRole('combobox')

    expect(dropdown).toHaveValue('1')
    expect(dropdown).toHaveDisplayValue('0.5 kg')

    let options = screen.getAllByRole('option')

    // Get the first half options, because we have two
    // dropdowns in the page
    options = options.slice(0, options.length / 2)

    expect(options).toHaveLength(12)

    expect(options[1]).toHaveTextContent('0 - Remove')
    expect(options[1]).toHaveValue('0')

    expect(options[11]).toHaveTextContent('5 kg +')
    expect(options[11]).toHaveValue('10')

    fireEvent.change(dropdown, { target: { value: '10' } })
    expect(onChange).toHaveBeenLastCalledWith(10)

    expect(dropdown).not.toBeInTheDocument()

    const [input] = screen.getAllByRole('textbox')

    expect(input).toHaveValue('5')

    fireEvent.change(input, { target: { value: '6' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenLastCalledWith(12)
  })

  it('can handle decimal values with both periods and commas with unit multiplier', () => {
    const onChange = jest.fn()
    const showToast = jest.fn()

    render(
      <ToastContext.Provider
        value={{ showToast, hideToast: jest.fn(), toastState: {} }}
      >
        <QuantitySelector
          id="1"
          value={10}
          maxValue={50}
          onChange={onChange}
          unitMultiplier={0.5}
          measurementUnit="kg"
        />
      </ToastContext.Provider>
    )

    const [input] = screen.getAllByRole('textbox')

    fireEvent.change(input, { target: { value: '5.5' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenLastCalledWith(11)

    fireEvent.change(input, { target: { value: '5.6' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenLastCalledWith(11)

    expect(showToast).toHaveBeenCalledTimes(1)
    expect(showToast).toHaveBeenLastCalledWith(
      'This product is sold by fractions of 0.5kg. That is why the entered quantity has been rounded to 5.5kg.'
    )

    fireEvent.change(input, { target: { value: '6,5' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenLastCalledWith(13)
  })

  it('should not include grouping separators on large numbers', () => {
    const onChange = jest.fn()

    render(
      <QuantitySelector id="1" value={10} maxValue={1000} onChange={onChange} />
    )

    const [input] = screen.getAllByRole('textbox')

    fireEvent.change(input, { target: { value: '1000' } })
    fireEvent.blur(input)

    expect(input).toHaveValue('1000')
    expect(onChange).toHaveBeenLastCalledWith(1000)
  })

  it('should not remove the product when rounding down the value', () => {
    const onChange = jest.fn()

    render(
      <QuantitySelector id="1" value={10} maxValue={50} onChange={onChange} />
    )

    const [input] = screen.getAllByRole('textbox')

    fireEvent.change(input, { target: { value: '0.1' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenLastCalledWith(1)
  })

  it('should not show toast if typed number is the same', () => {
    const onChange = jest.fn()
    const showToast = jest.fn()

    render(
      <ToastContext.Provider
        value={{ showToast, hideToast: jest.fn(), toastState: {} }}
      >
        <QuantitySelector
          id="1"
          value={11}
          maxValue={50}
          onChange={onChange}
          unitMultiplier={0.5}
          measurementUnit="kg"
        />
      </ToastContext.Provider>
    )

    const [input] = screen.getAllByRole('textbox')

    fireEvent.change(input, { target: { value: '5,5' } })
    fireEvent.blur(input)

    expect(showToast).not.toHaveBeenCalled()
  })

  it('should show toast if number is rounded to below MAX_DROPDOWN_VALUE threshold', () => {
    const onChange = jest.fn()
    const showToast = jest.fn()

    render(
      <ToastContext.Provider
        value={{ showToast, hideToast: jest.fn(), toastState: {} }}
      >
        <QuantitySelector
          id="1"
          value={10}
          maxValue={50}
          onChange={onChange}
          unitMultiplier={0.5}
          measurementUnit="kg"
        />
      </ToastContext.Provider>
    )

    const [input] = screen.getAllByRole('textbox')

    fireEvent.change(input, { target: { value: '0.1' } })
    fireEvent.blur(input)

    expect(showToast).toHaveBeenCalled()
  })

  it('should remove item when changing quantity in dropdown to 0', () => {
    const onChange = jest.fn()
    const showToast = jest.fn()

    render(
      <ToastContext.Provider
        value={{ showToast, hideToast: jest.fn(), toastState: {} }}
      >
        <QuantitySelector id="1" value={1} maxValue={50} onChange={onChange} />
      </ToastContext.Provider>
    )

    const [input] = screen.getAllByRole('combobox')

    fireEvent.change(input, { target: { value: '0' } })

    expect(showToast).not.toHaveBeenCalled()
    expect(onChange).toHaveBeenCalledWith(0)
  })

  describe('input typing', () => {
    beforeEach(() => {
      jest.useFakeTimers()
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    it('should update the cart once, after the user stops typing', () => {
      const onChange = jest.fn()

      render(
        <QuantitySelector id="1" value={10} maxValue={50} onChange={onChange} />
      )

      const [input] = screen.getAllByRole('textbox')

      fireEvent.change(input, { target: { value: '2' } })
      fireEvent.change(input, { target: { value: '25' } })

      expect(onChange).not.toHaveBeenCalled()
      expect(input).toHaveValue('25')

      act(() => {
        jest.advanceTimersByTime(500)
      })

      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenLastCalledWith(25)
    })

    it('should not remove the item when the field is emptied', () => {
      const onChange = jest.fn()

      render(
        <QuantitySelector id="1" value={12} maxValue={50} onChange={onChange} />
      )

      const [input] = screen.getAllByRole('textbox')

      fireEvent.change(input, { target: { value: '' } })

      act(() => {
        jest.advanceTimersByTime(500)
      })

      fireEvent.blur(input)

      expect(onChange).not.toHaveBeenCalled()
      expect(input).toHaveValue('12')
    })

    it('should keep the typed text in the field after the value is sent', () => {
      const onChange = jest.fn()

      render(
        <QuantitySelector
          id="1"
          value={20}
          maxValue={50}
          onChange={onChange}
          unitMultiplier={0.5}
          measurementUnit="kg"
        />
      )

      const [input] = screen.getAllByRole('textbox')

      fireEvent.focus(input)
      fireEvent.change(input, { target: { value: '1,' } })

      act(() => {
        jest.advanceTimersByTime(500)
      })

      expect(onChange).toHaveBeenLastCalledWith(2)
      expect(input).toHaveValue('1,')
    })

    it('should send the value once when leaving the field before the pause', () => {
      const onChange = jest.fn()

      render(
        <QuantitySelector id="1" value={10} maxValue={50} onChange={onChange} />
      )

      const [input] = screen.getAllByRole('textbox')

      fireEvent.change(input, { target: { value: '25' } })
      fireEvent.blur(input)

      act(() => {
        jest.advanceTimersByTime(500)
      })

      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onChange).toHaveBeenLastCalledWith(25)
    })
  })
})
