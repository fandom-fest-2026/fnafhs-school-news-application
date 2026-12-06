import { expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import RoleSelect from '../../src/bands/interfaces/RoleSelect.vue'
it('locks specialty until a family is chosen and clears roles outside the new family', async () => {
  const wrapper = mount(RoleSelect, {
    props: {
      modelValue: '',
      families: [
        { key: 'strings', name: 'Cuerdas', roles: [{ key: 'bass', name: 'Bajista', icon: '♫' }] },
        { key: 'voice', name: 'Voces', roles: [{ key: 'singer', name: 'Vocalista', icon: '♪' }] },
      ],
      'onUpdate:modelValue': (value) => wrapper.setProps({ modelValue: value }),
    },
  })
  const [family, role] = wrapper.findAll('select')
  expect(role!.attributes()).toHaveProperty('disabled')
  await family!.setValue('strings')
  expect(role!.attributes()).not.toHaveProperty('disabled')
  await role!.setValue('bass')
  await family!.setValue('voice')
  expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
  expect(role!.text()).not.toContain('Bajista')
})
