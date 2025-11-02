import React, { Component } from 'react';
import { FaCopy, FaEdit, FaTrash, FaEye, FaEyeSlash } from 'react-icons/fa';
import './App.css';

const STORAGE_KEY = 'password_manager_data_v1';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      website: '',
      username: '',
      password: '',
      passwords: [],
      alertVisible: false,
      editing: false,
      editIndex: null,
      showPasswordIndex: null
    };
  }

  componentDidMount() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        this.setState({ passwords: JSON.parse(saved) });
      } catch (e) {
        console.error('Invalid saved data', e);
      }
    }
  }

  persist = (passwords) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(passwords));
  };

  maskPassword = (pass) => {
    if (!pass) return '';
    return '*'.repeat(pass.length);
  };

  copyPassword = async (pass) => {
    if (!pass) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(pass);
      } else {
        const ta = document.createElement('textarea');
        ta.value = pass;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      this.setState({ alertVisible: true });
      setTimeout(() => this.setState({ alertVisible: false }), 1800);
    } catch (err) {
      console.error('Copy failed', err);
    }
  };

  deletePassword = (index) => {
    const updatedPasswords = [...this.state.passwords];
    updatedPasswords.splice(index, 1);

    this.setState({ passwords: updatedPasswords }, () => {
      this.persist(updatedPasswords); // ✅ correct key now
    });

    alert("Password deleted successfully!");
  };

  showPasswords = () => {
    this.setState({
      website: '',
      username: '',
      password: '',
      editing: false,
      editIndex: null,
      showPasswordIndex: null
    });
  };

  savePassword = () => {
    const { website, username, password, passwords, editing, editIndex } = this.state;
    if (!website.trim() || !username.trim() || !password.trim()) {
      alert('Please fill all fields.');
      return;
    }

    if (editing && editIndex !== null) {
      const updated = [...passwords];
      updated[editIndex] = { website, username, password };
      this.setState({ passwords: updated }, () => {
        this.persist(updated);
        this.showPasswords();
      });
    } else {
      const updated = [...passwords, { website, username, password }];
      this.setState({ passwords: updated }, () => {
        this.persist(updated);
        this.showPasswords();
      });
    }
  };

  editPassword = (index) => {
    const item = this.state.passwords[index];
    this.setState({
      editing: true,
      editIndex: index,
      website: item.website,
      username: item.username,
      password: item.password,
      showPasswordIndex: index
    });
  };

  toggleShowPassword = (index) => {
    this.setState((prev) => ({
      showPasswordIndex: prev.showPasswordIndex === index ? null : index
    }));
  };

  clearAll = () => {
    if (!window.confirm('Clear all saved passwords?')) return;
    this.setState({ passwords: [] }, () => {
      this.persist([]);
      this.showPasswords();
    });
  };

  renderPasswordList = () => {
    const { passwords, showPasswordIndex } = this.state;
    if (!passwords || passwords.length === 0) return null;
    return passwords.map((item, idx) => (
      <div className="passwordItem" key={idx}>
        <div className="label">Website:</div>
        <div className="value">{item.website}</div>

        <div style={{ gridColumn: '1/2' }} className="label">Username:</div>
        <div style={{ gridColumn: '2/4' }} className="value">{item.username}</div>

        <div style={{ gridColumn: '1/2' }} className="label">Password:</div>
        <div style={{ gridColumn: '2/3' }} className="value">
          {showPasswordIndex === idx ? item.password : this.maskPassword(item.password)}
        </div>

        <div className="actions" style={{ gridColumn: '3/4' }}>
          <button className="smallBtn" onClick={() => this.toggleShowPassword(idx)} title="Show/Hide">
            {showPasswordIndex === idx ? <FaEyeSlash /> : <FaEye />}
          </button>
          <button className="iconBtn" onClick={() => this.copyPassword(item.password)} title="Copy">
            <FaCopy />
          </button>
          <button className="iconBtn" onClick={() => this.editPassword(idx)} title="Edit">
            <FaEdit />
          </button>
          <button className="iconBtn" onClick={() => this.deletePassword(idx)} title="Delete">
            <FaTrash />
          </button>
        </div>
      </div>
    ));
  };

  render() {
    const { website, username, password, passwords, editing, alertVisible } = this.state;
    return (
      <div className="card" role="main">
        <h1 className="heading">Password Manager</h1>

        <div className="sectionTitle">
          <div>Your Passwords</div>
          {alertVisible && <div className="alert">(Copied!)</div>}
        </div>

        {(!passwords || passwords.length === 0) ? (
          <div className="noData">No Data To Show</div>
        ) : (
          <div className="list">
            {this.renderPasswordList()}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="smallBtn" onClick={this.clearAll}>Clear All</button>
            </div>
          </div>
        )}

        <div className="sectionTitle" style={{ marginTop: 18 }}>
          <div>{editing ? 'Edit Password' : 'Add a Password'}</div>
          <div className="footerNote">All data stored locally in your browser</div>
        </div>

        <div className="formRow">
          <input className="input" placeholder="Website" value={website} onChange={(e) => this.setState({ website: e.target.value })} />
        </div>
        <div className="formRow">
          <input className="input" placeholder="Username" value={username} onChange={(e) => this.setState({ username: e.target.value })} />
        </div>
        <div className="formRow">
          <input className="input" placeholder="Password" value={password} onChange={(e) => this.setState({ password: e.target.value })} />
        </div>
        <div className="formRow">
          <button className="addBtn" onClick={this.savePassword}>{editing ? 'Update Password' : 'Add Password'}</button>
        </div>

      </div>
    );
  }
}

export default App;
