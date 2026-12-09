<?php namespace std\ui\dropdown\controllers\main;

class Xhr extends \Controller
{
    public $allow = self::XHR;

    public function load()
    {
        if ($data = _xj64($this->data('xdata'))) {
            if ($path = $data['path'] ?? false) {
                $call = $this->_call([$path, unpack_models($data['data'] ?? [])]);

                $this->jquery(".std_ui_dropdown__main__dropdown[instance='" . $this->data('instance') . "']")->html($call->perform());
            }
        }
    }
}
